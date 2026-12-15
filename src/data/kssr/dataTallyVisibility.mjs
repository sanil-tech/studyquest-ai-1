export function dataTallyCountVisible(spec, done = false) {
  return spec.revealCounts === true || (done === true && spec.revealCountsOnDone === true);
}
