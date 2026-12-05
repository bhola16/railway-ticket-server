declare module "sslcommerz-lts" {
  interface SSLCommerzInitResponse {
    status?: string;
    GatewayPageURL?: string;
    sessionkey?: string;
    failedreason?: string;
  }

  interface SSLCommerzValidationResponse {
    status?: string;
    tran_id?: string;
    val_id?: string;
    amount?: string;
    currency?: string;
    risk_level?: string;
    bank_tran_id?: string;
    card_type?: string;
  }

  interface SSLCommerzInitData {
    [key: string]: string | number;
  }

  export default class SSLCommerzPayment {
    constructor(storeId: string, storePassword: string, isLive: boolean);

    init(data: SSLCommerzInitData): Promise<SSLCommerzInitResponse>;

    validate(data: { val_id: string }): Promise<SSLCommerzValidationResponse>;
  }
}
