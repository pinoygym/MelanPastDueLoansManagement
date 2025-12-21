
import { WorkflowStatus } from './types';

export const STATUS_FLOW: Record<WorkflowStatus, WorkflowStatus[]> = {
  [WorkflowStatus.NOT_LOCATED]: [WorkflowStatus.LOCATED],
  [WorkflowStatus.LOCATED]: [WorkflowStatus.W_DISCLOSURE, WorkflowStatus.WO_DISCLOSURE],
  [WorkflowStatus.W_DISCLOSURE]: [WorkflowStatus.MOVING, WorkflowStatus.NOT_MOVING],
  [WorkflowStatus.WO_DISCLOSURE]: [WorkflowStatus.MOVING, WorkflowStatus.NOT_MOVING],
  [WorkflowStatus.MOVING]: [WorkflowStatus.NOT_MOVING],
  [WorkflowStatus.NOT_MOVING]: [WorkflowStatus.MOVING, WorkflowStatus.DEMAND_QUEUE],
  [WorkflowStatus.DEMAND_QUEUE]: [WorkflowStatus.FIRST_DEMAND],
  [WorkflowStatus.FIRST_DEMAND]: [WorkflowStatus.SECOND_DEMAND],
  [WorkflowStatus.SECOND_DEMAND]: [WorkflowStatus.SMALL_CLAIMS, WorkflowStatus.WRITE_OFF],
  [WorkflowStatus.SMALL_CLAIMS]: [],
  [WorkflowStatus.WRITE_OFF]: [],
};

export const STATUS_LABELS: Record<WorkflowStatus, string> = {
  [WorkflowStatus.NOT_LOCATED]: 'Not Located',
  [WorkflowStatus.LOCATED]: 'Located',
  [WorkflowStatus.W_DISCLOSURE]: 'Negotiation (W/ Disclosure)',
  [WorkflowStatus.WO_DISCLOSURE]: 'Negotiation (W/O Disclosure)',
  [WorkflowStatus.MOVING]: 'Moving (Paying)',
  [WorkflowStatus.NOT_MOVING]: 'Not Moving (Default)',
  [WorkflowStatus.DEMAND_QUEUE]: 'Demand Queue',
  [WorkflowStatus.FIRST_DEMAND]: '1st Demand Sent',
  [WorkflowStatus.SECOND_DEMAND]: '2nd Demand Sent',
  [WorkflowStatus.SMALL_CLAIMS]: 'Small Claims Court',
  [WorkflowStatus.WRITE_OFF]: 'Written Off',
};

export const STATUS_COLORS: Record<WorkflowStatus, string> = {
  [WorkflowStatus.NOT_LOCATED]: 'bg-slate-100 text-slate-700 border-slate-200',
  [WorkflowStatus.LOCATED]: 'bg-cyan-50 text-cyan-700 border-cyan-100',
  [WorkflowStatus.W_DISCLOSURE]: 'bg-blue-50 text-blue-700 border-blue-100',
  [WorkflowStatus.WO_DISCLOSURE]: 'bg-indigo-50 text-indigo-700 border-indigo-100',
  [WorkflowStatus.MOVING]: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  [WorkflowStatus.NOT_MOVING]: 'bg-amber-50 text-amber-700 border-amber-100',
  [WorkflowStatus.DEMAND_QUEUE]: 'bg-purple-50 text-purple-700 border-purple-100',
  [WorkflowStatus.FIRST_DEMAND]: 'bg-orange-50 text-orange-700 border-orange-100',
  [WorkflowStatus.SECOND_DEMAND]: 'bg-rose-50 text-rose-700 border-rose-100',
  [WorkflowStatus.SMALL_CLAIMS]: 'bg-red-50 text-red-700 border-red-100',
  [WorkflowStatus.WRITE_OFF]: 'bg-gray-100 text-gray-700 border-gray-200',
};

// Groups for the overview cards
export const STATUS_GROUPS = {
  CRITICAL: [WorkflowStatus.NOT_MOVING, WorkflowStatus.DEMAND_QUEUE, WorkflowStatus.FIRST_DEMAND],
  LEGAL: [WorkflowStatus.SECOND_DEMAND, WorkflowStatus.SMALL_CLAIMS],
  RECOVERY: [WorkflowStatus.MOVING, WorkflowStatus.LOCATED, WorkflowStatus.W_DISCLOSURE],
};
