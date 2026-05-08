declare module 'midtrans-client' {
  interface SnapConfig {
    isProduction: boolean
    serverKey: string
    clientKey: string
  }

  interface TransactionDetails {
    order_id: string
    gross_amount: number
  }

  interface CustomerDetails {
    first_name?: string
    email?: string
  }

  interface TransactionParam {
    transaction_details: TransactionDetails
    customer_details?: CustomerDetails
    credit_card?: { secure: boolean }
  }

  interface SnapTransaction {
    token: string
    redirect_url: string
  }

  class Snap {
    constructor(config: SnapConfig)
    createTransaction(param: TransactionParam): Promise<SnapTransaction>
  }
}
