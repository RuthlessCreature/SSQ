export function comparePhaseOrders({
  phase1Area,
  phase2Area,
  allowancePct,
  coveragePerCarton,
  todayPrice,
  futurePrice,
  deliveryNow,
  deliveryLater,
  storageMonthly,
  storageMonths,
  completionPct,
  returnRecovery
}) {
  const values = [phase1Area, phase2Area, allowancePct, coveragePerCarton, todayPrice, futurePrice, deliveryNow, deliveryLater, storageMonthly, storageMonths, completionPct, returnRecovery];
  if (!values.every(Number.isFinite) || phase1Area <= 0 || phase2Area <= 0 || allowancePct < 0 || allowancePct > 100 || coveragePerCarton <= 0 || values.slice(4).some((value) => value < 0) || completionPct > 100) {
    throw new RangeError("Enter valid non-negative values and a completion chance from 0 to 100%.");
  }

  const allowance = 1 + allowancePct / 100;
  const totalCartons = Math.ceil(((phase1Area + phase2Area) * allowance) / coveragePerCarton - 1e-10);
  const phase1Cartons = Math.ceil((phase1Area * allowance) / coveragePerCarton - 1e-10);
  const laterCartons = Math.max(0, totalCartons - phase1Cartons);
  const completionChance = completionPct / 100;
  const cancellationChance = 1 - completionChance;
  const storageCost = storageMonthly * storageMonths;
  const allNowBaseCost = totalCartons * todayPrice + deliveryNow + storageCost;
  const cancellationCredit = cancellationChance * laterCartons * returnRecovery;
  const allNowExpectedCost = allNowBaseCost - cancellationCredit;
  const phase1Cost = phase1Cartons * todayPrice + deliveryNow;
  const phase2CostIfCompleted = laterCartons * futurePrice + deliveryLater;
  const stagedExpectedCost = phase1Cost + completionChance * phase2CostIfCompleted;

  return {
    totalCartons,
    phase1Cartons,
    laterCartons,
    storageCost,
    cancellationCredit,
    allNowBaseCost,
    allNowExpectedCost,
    phase1Cost,
    phase2CostIfCompleted,
    stagedExpectedCost,
    lowerExpectedCost: allNowExpectedCost === stagedExpectedCost ? "tie" : allNowExpectedCost < stagedExpectedCost ? "all-now" : "staged"
  };
}
