import { Injectable } from '@nestjs/common';

@Injectable()
export class FraudService {
  // Very basic heuristic for demo purposes
  isPotentialFraud(amount: number): boolean {
    if (!Number.isFinite(amount)) {
      return false;
    }

    // Flag unusually large payments
    return amount > 10000;
  }
}
