import type { PublicClient } from 'viem'
import CTFExchangeAbi from '../abi/CTFExchange.json'

export const CTF_EXCHANGE_CONTRACT = '0x4bFb41d5B3570DeFd03C39a9A4D8dE6Bd8B8982E'

const consolePreix = '[CtfExchange]'

export class CTFExchange {
  publicClient: PublicClient
  constructor(publicClient: PublicClient) {
    this.publicClient = publicClient
  }
  async getCTFAddress() {
    // UMIP-107 Optimistic Oracle 的唯一查询标识符
    const data = await this.publicClient.readContract({
      abi: CTFExchangeAbi,
      address: CTF_EXCHANGE_CONTRACT,
      functionName: 'getCtf',
    })
    console.log(`${consolePreix} getCTFAddress: ${data}`)
  }

  async getOrderStatus(orderHash: string) {
    const data = await this.publicClient.readContract({
      abi: CTFExchangeAbi,
      address: CTF_EXCHANGE_CONTRACT,
      functionName: 'getOrderStatus',
      args: [orderHash]
    })
    console.log(`${consolePreix} getOrderStatus: `, data)
  }

  // Gets the conditionId from a tokenId
  // 通过tokenId 获取conditionId
  async getConditionalId(tokenId: string) {
    const data = await this.publicClient.readContract({
      abi: CTFExchangeAbi,
      address: CTF_EXCHANGE_CONTRACT,
      functionName: 'getConditionId',
      args: [tokenId]
    })
    console.log(`${consolePreix} getConditionalId: `, data)
    console.log(' └─ 通过tokenId(也就是positionId) 获取conditionId')
  }


  // 获得 tokenId 的补集 即 对于一个question的 tokenId 相应的另一个选项
  async getComplement(tokenId: string) {
    const data = await this.publicClient.readContract({
      abi: CTFExchangeAbi,
      address: CTF_EXCHANGE_CONTRACT,
      functionName: 'getComplement',
      args: [tokenId]
    })
    // console.log(`┌─ ${consolePreix} getComplement: `, data)
    console.log(`${consolePreix} getComplement: `, data)
    console.log(' └─ 获得 tokenId 的补集 即 对于一个question的 tokenId 相应的另一个选项')
    return data
  }

  async getSafeAddress(walletAddress: string) {
    const data = await this.publicClient.readContract({
      abi: CTFExchangeAbi,
      address: CTF_EXCHANGE_CONTRACT,
      functionName: 'getSafeAddress',
      args: [walletAddress]
    })
    console.log(`${consolePreix} getSafeAddress: `, data)
    console.log(' └─ 获取Polymarket Gnosis Safe地址')
    return data
  }

  async getCollateral() {
    const data = await this.publicClient.readContract({
      abi: CTFExchangeAbi,
      address: CTF_EXCHANGE_CONTRACT,
      functionName: 'getCollateral',
    })
    console.log(`${consolePreix} getCollateral: `, data)
    console.log(' └─ 抵押物token地址')
    return data
  }


  async validateTokenId(tokenId: string) {
    // UMIP-107 Optimistic Oracle 的唯一查询标识符
    const data = await this.publicClient.readContract({
      abi: CTFExchangeAbi,
      address: CTF_EXCHANGE_CONTRACT,
      functionName: 'validateTokenId',
      args: [tokenId]
    })
    console.log(`${consolePreix} validateTokenId: ${data}`)
  }
}
