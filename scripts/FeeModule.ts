import type { PublicClient } from 'viem'
import FeeModuelAbi from '../abi/FeeModule.json'

export const FEE_MODULE_CONTRACT = '0xE3f18aCc55091e2c48d883fc8C8413319d4Ab7b0'


export class FeeModule {
  publicClient: PublicClient
  constructor(publicClient: PublicClient) {
    this.publicClient = publicClient
  }
  async getCTFAddress() {
    // UMIP-107 Optimistic Oracle 的唯一查询标识符
    const data = await this.publicClient.readContract({
      abi: FeeModuelAbi,
      address: FEE_MODULE_CONTRACT,
      functionName: 'ctf',
    })
    console.log(`[FeeModule] getCTFAddress: ${data}`)
  }
  async getExchangeAddress() {
    // UMIP-107 Optimistic Oracle 的唯一查询标识符
    const data = await this.publicClient.readContract({
      abi: FeeModuelAbi,
      address: FEE_MODULE_CONTRACT,
      functionName: 'exchange',
    })
    console.log(`[FeeModule] getExchangeAddress: ${data}`)
  }
}
