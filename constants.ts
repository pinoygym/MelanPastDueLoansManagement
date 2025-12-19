
import { WorkflowStatus } from './types';

export const STATUS_FLOW: Record<WorkflowStatus, WorkflowStatus[]> = {
  [WorkflowStatus.NOT_LOCATED]: [WorkflowStatus.LOCATED],
  [WorkflowStatus.LOCATED]: [WorkflowStatus.W_DISCLOSURE, WorkflowStatus.WO_DISCLOSURE],
  [WorkflowStatus.W_DISCLOSURE]: [WorkflowStatus.MOVING, WorkflowStatus.NOT_MOVING],
  [WorkflowStatus.WO_DISCLOSURE]: [WorkflowStatus.MOVING, WorkflowStatus.NOT_MOVING],
  [WorkflowStatus.MOVING]: [WorkflowStatus.NOT_MOVING],
  [WorkflowStatus.NOT_MOVING]: [WorkflowStatus.MOVING, WorkflowStatus.DEMAND_QUEUE],
  [WorkflowStatus.DEMAND_QUEUE]: [WorkflowStatus.FIRST_DEMAND_SENT],
  [WorkflowStatus.FIRST_DEMAND_SENT]: [WorkflowStatus.SECOND_DEMAND_SENT],
  [WorkflowStatus.SECOND_DEMAND_SENT]: [WorkflowStatus.SMALL_CLAIMS, WorkflowStatus.WRITE_OFF],
  [WorkflowStatus.SMALL_CLAIMS]: [],
  [WorkflowStatus.WRITE_OFF]: [],
};

export const STATUS_LABELS: Record<WorkflowStatus, string> = {
  [WorkflowStatus.NOT_LOCATED]: 'Not Located',
  [WorkflowStatus.LOCATED]: 'Located',
  [WorkflowStatus.W_DISCLOSURE]: 'Negotiation (W/ Disclosure)',
  [WorkflowStatus.WO_DISCLOSURE]: 'Negotiation (W/O Disclosure)',
  [WorkflowStatus.MOVING]: 'Moving (Paying Regularly)',
  [WorkflowStatus.NOT_MOVING]: 'Not Moving (Defaulting)',
  [WorkflowStatus.DEMAND_QUEUE]: 'Demand Queue (Pending)',
  [WorkflowStatus.FIRST_DEMAND_SENT]: '1st Demand Sent',
  [WorkflowStatus.SECOND_DEMAND_SENT]: '2nd Demand Sent',
  [WorkflowStatus.SMALL_CLAIMS]: 'Small Claims Court',
  [WorkflowStatus.WRITE_OFF]: 'Written Off',
};

export const STATUS_COLORS: Record<WorkflowStatus, string> = {
  [WorkflowStatus.NOT_LOCATED]: 'bg-slate-100 text-slate-700',
  [WorkflowStatus.LOCATED]: 'bg-cyan-100 text-cyan-700',
  [WorkflowStatus.W_DISCLOSURE]: 'bg-blue-100 text-blue-700',
  [WorkflowStatus.WO_DISCLOSURE]: 'bg-indigo-100 text-indigo-700',
  [WorkflowStatus.MOVING]: 'bg-emerald-100 text-emerald-700',
  [WorkflowStatus.NOT_MOVING]: 'bg-amber-100 text-amber-700',
  [WorkflowStatus.DEMAND_QUEUE]: 'bg-purple-100 text-purple-700',
  [WorkflowStatus.FIRST_DEMAND_SENT]: 'bg-orange-100 text-orange-700',
  [WorkflowStatus.SECOND_DEMAND_SENT]: 'bg-rose-100 text-rose-700',
  [WorkflowStatus.SMALL_CLAIMS]: 'bg-red-100 text-red-700',
  [WorkflowStatus.WRITE_OFF]: 'bg-gray-200 text-gray-700',
};
