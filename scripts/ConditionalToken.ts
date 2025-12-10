import { encodeFunctionData } from 'viem/utils'
import { Base } from './Base'
import conditionalTokensAbi from '../abi/conditionalTokensAbi.json'


const consolePreix = '[ConditionalToken]'

export const CONDITIONAL_TOKENS_CONTRACT = '0x4d97dcd97ec945f40cf65f87097ace5ea0476045'

export class ConditionalToken extends Base {
  // async getOutcomeSlotCount() {
  //   const {data} = await this.publicClient.call({
  //     to: CONDITIONAL_TOKENS_CONTRACT,
  //     data: encodeFunctionData({
  //       abi: conditionalTokensAbi,
  //       functionName: 'getOutcomeSlotCount',
  //       args: ['0x7c912cf98ee6392b8b7bfad10bf1f359e2731623fff74b4e2db99a033000c597']
  //     })
  //   })
  //   let outcomeSlotCount = -1
  //   if (data) {
  //     outcomeSlotCount = fromHex(data, 'number')
  //   }
  //   console.log(`getOutcomeSlotCount ---> OutcomeSlotCount: ${outcomeSlotCount}`)
  //   return
  // },
  // 改用 readContract 方便点 无需处理返回值，readContract会根据abi相应返回的类型处理返回的结果
  async getOutcomeSlotCount(conditionalId: string) {
    const data = await this.publicClient.readContract({
      address: CONDITIONAL_TOKENS_CONTRACT,
      functionName: 'getOutcomeSlotCount',
      abi: conditionalTokensAbi,
      args: [conditionalId]
    })
    console.log(`${consolePreix} getOutcomeSlotCount: ${data}`)
    return
  }


  async getConditionId(params: {oracle:string, questionId: string, outcomeSlotCount: string}) {

    const { data } = await this.publicClient.call({
      to: CONDITIONAL_TOKENS_CONTRACT,
      data: encodeFunctionData({
        abi: conditionalTokensAbi,
        functionName: 'getConditionId',
        args: [
          // oracle
          params.oracle,
          // questionId
          // '0xedd5353fdb5de9995a076f0f724c02343076850926aaa70dbc3b0ab0bf32c34c',
          params.questionId,
          // outcomeSlotCount
          params.outcomeSlotCount
          // '0x0000000000000000000000000000000000000000000000000000000000000002'

        ]
      })
    })
    console.log(`${consolePreix} getConditionId: ${data}`)
    if (!data) throw Error('not found conditionId')
    return data
  }

  async balanceOf(owner: string, tokenId: string) {
    const data = await this.publicClient.readContract({
      address: CONDITIONAL_TOKENS_CONTRACT,
      abi: conditionalTokensAbi,
      functionName: 'balanceOf',
      args: [owner, tokenId]
    })
    console.log(`${consolePreix} balanceOf: ${data}`)
    return
  }
}
