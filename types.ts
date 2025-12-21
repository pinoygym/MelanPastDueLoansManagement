
export enum WorkflowStatus {
  NOT_LOCATED = 'NOT_LOCATED',
  LOCATED = 'LOCATED',
  W_DISCLOSURE = 'W_DISCLOSURE',
  WO_DISCLOSURE = 'WO_DISCLOSURE',
  MOVING = 'MOVING',
  NOT_MOVING = 'NOT_MOVING',
  DEMAND_QUEUE = 'DEMAND_QUEUE',
  FIRST_DEMAND = '1ST_DEMAND',
  SECOND_DEMAND = '2ND_DEMAND',
  SMALL_CLAIMS = 'SMALL_CLAIMS',
  WRITE_OFF = 'WRITE_OFF'
}

export interface Borrower {
  id: string;
  fullName: string;
  loanId: string;
  status: WorkflowStatus;
  daysInStatus: number;
  totalLoan: number;
  outstandingBalance: number;
  lastPaymentDate: string | null;
  nextActionDueAt: string | null;
  hasDisclosure: boolean;
}

export interface ActionLog {
  id: string;
  borrowerId: string;
  actionType: 'CALL' | 'SMS' | 'LETTER' | 'EMAIL' | 'VISIT' | 'STATUS_CHANGE' | 'PAYMENT';
  notes: string;
  createdAt: string;
}

export interface CollectionSummary {
  totalUnderManagement: number;
  activeRecoveryRate: number;
  queueCounts: Record<WorkflowStatus, number>;
}
