export const SUBTOPIC_CORE_REWARD = Object.freeze({ xp: 15, coins: 5 });

const lockByPupil = new Map();

/** Only callable after the route has verified the pupil, published lesson and all five core answers. */
export async function finishValidatedSubtopic({ db, studentId, lessonId, sp, title }) {
  let unlock;
  const wait = lockByPupil.get(studentId) ?? Promise.resolve();
  const gate = new Promise((resolve) => { unlock = resolve; });
  const tail = wait.then(() => gate);
  lockByPupil.set(studentId, tail);
  await wait;

  try {
    const rows = await db.LessonProgress.filter({ student_id: studentId, lesson_id: lessonId });
    const completed = rows.find((row) => row.completion_status === "completed");
    if (completed) {
      const status = ["processing", "needs_review"].includes(completed.completion_reward_state) ? "pending_review" : "already_completed";
      return { success: true, completed: true, reward: { status, xp: 0, coins: 0 } };
    }

    const patch = {
      completion_status: "completed",
      completed_at: new Date().toISOString(),
      completion_reward_state: "processing",
    };
    const progress = rows[0]
      ? await db.LessonProgress.update(rows[0].id, patch)
      : await db.LessonProgress.create({ student_id: studentId, lesson_id: lessonId, sp_code: sp, ...patch });
    if (!progress?.id) throw new Error("Simpanan kemajuan belum disahkan.");
    if (progress.completion_reward_state !== "processing") {
      return { success: true, completed: true, reward: { status: "pending_review", xp: 0, coins: 0 } };
    }

    const { xp, coins } = SUBTOPIC_CORE_REWARD;
    const reference_id = "subtopic-core:" + progress.id;
    try {
      // Never assume transient reads returned zero. Read balances before changing them.
      const [wallets, progresses] = await Promise.all([
        db.Wallet.filter({ student_id: studentId }),
        db.Progress.filter({ student_id: studentId }),
      ]);
      if (wallets.length > 1 || progresses.length > 1) throw new Error("Rekod ganjaran tidak tunggal.");
      const oldXp = progresses[0];
      const total_xp = Number(oldXp?.total_xp || 0) + xp;
      const level = Math.max(oldXp?.level || 1, Math.floor(total_xp / 200) + 1);
      const xpRow = oldXp
        ? await db.Progress.update(oldXp.id, { total_xp, level })
        : await db.Progress.create({ student_id: studentId, total_xp, level });
      if (!xpRow?.id) throw new Error("XP belum disahkan.");

      const oldWallet = wallets[0];
      const balance = Number(oldWallet?.balance || 0) + coins;
      const wallet = oldWallet
        ? await db.Wallet.update(oldWallet.id, { balance })
        : await db.Wallet.create({ student_id: studentId, balance });
      if (!wallet?.id) throw new Error("Baki belum disahkan.");

      const ledger = await db.CoinTransaction.create({
        student_id: studentId, type: "earn", amount: coins, reference_id,
        reason: "Tamat subtopik: " + title,
      });
      if (!ledger?.id) throw new Error("Transaksi belum disahkan.");
      const done = await db.LessonProgress.update(progress.id, { completion_reward_state: "settled" });
      if (done?.completion_reward_state !== "settled") throw new Error("Status ganjaran belum disahkan.");
      return { success: true, completed: true, reward: { status: "awarded", xp, coins } };
    } catch {
      // A timeout may follow a successful write. Don't credit again without reconciling.
      await db.LessonProgress.update(progress.id, { completion_reward_state: "needs_review" }).catch(() => {});
      return { success: true, completed: true, reward: { status: "pending_review", xp: 0, coins: 0 } };
    }
  } finally {
    unlock();
    if (lockByPupil.get(studentId) === tail) lockByPupil.delete(studentId);
  }
}
