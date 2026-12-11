export interface OrderWithProducts {
  id: string;
  totalAmount: number;
  totalItems: number;
  status: string;
  paid: boolean;
  paidAt: Date | null;
  stripePaymentId: string | null;
  createdAt: Date;
  updatedAt: Date;
  orderItems: {
    id: string;
    name: string;
    price: number;
    quantity: number;
  }[];
}