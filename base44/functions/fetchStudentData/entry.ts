import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';
import { verifyStudentAccess } from '../../shared/authGuard.ts';
import { familyPaidRequestIds, familyTransactions, validCost } from "../../shared/familyRewards.mjs";
import { hasFirstMissionBadge } from '../../shared/firstMissionBadge.mjs';

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const db = base44.asServiceRole || base44;

    const body = await req.json().catch(() => ({}));
    const studentId = body?.student_id;

    if (!studentId) {
      return Response.json(
        { success: false, error: 'ID Pelajar diperlukan.' },
        { status: 400 }
      );
    }

    const access = await verifyStudentAccess(req, base44, db, studentId, body);
    if (!access.authorized && access.errorResponse) {
      return access.errorResponse;
    }

    // Fetch all student data in parallel using Service Role (after authorization check)
    const [childUser, progressRes, walletRes, transactionsRes, quizRes, rewardRequestsRes, parentRelsRes, firstMissionRows] = await Promise.all([
      db.entities.User.get(studentId).catch(() => null),
      db.entities.Progress.filter({ student_id: studentId }).catch(() => []),
      db.entities.Wallet.filter({ student_id: studentId }).catch(() => []),
      db.entities.CoinTransaction.filter({ student_id: studentId }, "-created_date", 50).catch(() => []),
      db.entities.QuizAttempt.filter({ student_id: studentId }, "-created_date", 50).catch(() => []),
      db.entities.RewardRequest.filter({ student_id: studentId }, "-created_date", 20).catch(() => []),
      db.entities.ParentChildRelationship.filter({ child_id: studentId, status: "active" }).catch(() => []),
      db.entities.LessonProgress.filter({ student_id: studentId, completion_status: "completed" }, "completed_at", 1).catch(() => []),
    ]);

    const progress = (progressRes && progressRes[0]) || { total_xp: 0, streak_days: 0, level: 1 };
    const quizAttempts = quizRes || [];
    const wallet = walletRes?.[0] || { balance: 0, coins: 0 };
    const transactions = familyTransactions(wallet, transactionsRes || []);
    const paidIds = familyPaidRequestIds(wallet);
    const parentId = parentRelsRes.find(rel => rel.parent_id === childUser?.linked_parent_id)?.parent_id || null;
    const rewardRequests = (rewardRequestsRes || []).filter(r => !r.family_parent_id || r.family_parent_id === parentId)
      .map(r => ({ ...r, family_debited: paidIds.has(r.id) }));
    const { family_journal: _privateJournal, ...shownWallet } = wallet;

    const rewards = parentId
      ? (await db.entities.Reward.filter({ parent_id: parentId, student_id: studentId, status: "active" }))
        .filter(r => r.status === "active" && validCost(r.coin_cost))
      : [];

    const studentUser = {
      id: studentId,
      nickname: childUser?.nickname || childUser?.full_name || "Penjelajah",
      full_name: childUser?.full_name || childUser?.nickname || "",
      username: childUser?.username || "",
      email: childUser?.email || "",
      selected_avatar: childUser?.selected_avatar || childUser?.avatar_emoji || "🦧",
      avatar_emoji: childUser?.avatar_emoji || childUser?.selected_avatar || "🦧",
      profile_picture_url: childUser?.profile_picture_url || null,
      is_child_account: childUser?.is_child_account === true,
      selected_creature: childUser?.selected_creature || "mat",
      equipped_avatar_items: childUser?.equipped_avatar_items || "{}",
      app_role: "student",
      education_level: childUser?.education_level || childUser?.school_year || "",
      school_name: childUser?.school_name || "",
      class_name: childUser?.class_name || "",
      gender: childUser?.gender || "",
      date_of_birth: childUser?.date_of_birth || "",
      country: childUser?.country || "Malaysia",
      state: childUser?.state || "",
      district: childUser?.district || "",
      student_id: childUser?.student_id || "",
    };

    return Response.json({
      success: true,
      user: studentUser,
      progress,
      wallet: shownWallet,
      transactions,
      quizAttempts,
      firstMissionCompleted: hasFirstMissionBadge(progress, firstMissionRows),
      rewardRequests,
      rewards,
      parentId,
    });

  } catch (error: any) {
    console.error("FetchStudentData Error:", error);
    return Response.json(
      { success: false, error: error.message || "Ralat pelayan." },
      { status: 500 }
    );
  }
}