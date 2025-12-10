import { encodeFunctionData, fromHex, trim } from 'viem/utils'
import { Base } from './Base'
import CTFAdapterV4abi from '../abi/CTFAdapterV4abi.json'

const consolePreix = '[CTFAdapter]'

export const CTF_ADAPTER_CONTRACT = '0x65070BE91477460D8A7AeEb94ef92fe056C2f2A7'

export class CTFAdapter extends Base {

  async getMaxAncillryData() {
    const {data} = await this.publicClient.call({
      to: CTF_ADAPTER_CONTRACT,
      data: encodeFunctionData({
        abi: CTFAdapterV4abi,
        functionName: 'MAX_ANCILLARY_DATA'
      })
    })
    let maxData = -1
    if (data) {
      maxData = fromHex(data, 'number')
    }
    console.log(`${consolePreix} MAX_ANCILLARY_DATA(创建问题时可输入的最大ancillary数据): ${maxData}`)
    return
  }
  // Time period after which an admin can manually resolve a condition
  // 安全期限 管理员可在超过该时间段后手动对 condition 进行最终裁决
  async getAfetyPeriod() {
    const {data} = await this.publicClient.call({
      to: CTF_ADAPTER_CONTRACT,
      data: encodeFunctionData({
        abi: CTFAdapterV4abi,
        functionName: 'SAFETY_PERIOD'
      })
    })
    let afetyPeriod = -1
    if (data) {
      afetyPeriod = fromHex(data, 'number')
    }
    console.log(`${consolePreix} SAFETY_PERIOD(安全期限): ${afetyPeriod}s `)
    return
  }

  async getOOId() {
    // UMIP-107 Optimistic Oracle 的唯一查询标识符
    const data = await this.publicClient.readContract({
      abi: CTFAdapterV4abi,
      address: CTF_ADAPTER_CONTRACT,
      functionName: 'YES_OR_NO_IDENTIFIER',
    })
    console.log(`${consolePreix} getOOId: ${data}`)
  }
  async getOptimisticOracle() {
    const data = await this.publicClient.readContract({
      abi: CTFAdapterV4abi,
      address: CTF_ADAPTER_CONTRACT,
      functionName: 'optimisticOracle',
    })
    console.log(`${consolePreix} optimisticOracle: ${data}`)
  }

  async getCollateralWhitelist() {
    const {data} = await this.publicClient.call({
      to: CTF_ADAPTER_CONTRACT,
      data: encodeFunctionData({
        abi: CTFAdapterV4abi,
        functionName: 'collateralWhitelist'
      })
    })
    console.log(`${consolePreix} collateralWhitelist: ${data ? trim(data) : ''} `)
    return
  }
  async getConditionalTokenFramework() {
    const {data} = await this.publicClient.call({
      to: CTF_ADAPTER_CONTRACT,
      data: encodeFunctionData({
        abi: CTFAdapterV4abi,
        functionName: 'ctf'
      })
    })
    console.log(`${consolePreix} ctf: ${data ? trim(data) : ''} `)
    return
  }
  // 检索问题的预期奖金数组(会请求预言机来获取价格)
  async getExpectedPayouts(questionId: string) {
    // const {data} = await this.publicClient.call({
    //   to: CTF_ADAPTER_CONTRACT,
    //   data: encodeFunctionData({
    //     abi: CTFAdapterV4abi,
    //     functionName: 'getExpectedPayouts',
    //     args: [questionId]
    //   })
    // })
    // if (!data) return console.error('error')
    // const [arr] = decodeAbiParameters(
    //   [{type: 'uint256[]'}],
    //   data
    // )
    // // uint256[]
    // // console.log(data)
    // console.log(`getExpectedPayouts: ${arr} `)
    // return

    const data = await this.publicClient.readContract({
      abi: CTFAdapterV4abi,
      address: CTF_ADAPTER_CONTRACT,
      functionName: 'getExpectedPayouts',
      args: [questionId]
    })
    console.log(`${consolePreix} getExpectedPayouts(调用OO获取结果-未结束的查不到...):`, data)
  }

  async getQuestion(questionId: string) {
    // const {data} = await this.publicClient.call({
    //   to: CTF_ADAPTER_CONTRACT,
    //   data: encodeFunctionData({
    //     abi: CTFAdapterV4abi,
    //     functionName: 'getQuestion',
    //     args: [questionId]
    //   })
    // })
    // console.log(data)
    const data = await this.publicClient.readContract({
      abi: CTFAdapterV4abi,
      address: CTF_ADAPTER_CONTRACT,
      functionName: 'getQuestion',
      args: [questionId]
    })
    console.log(`${consolePreix} getQuestion: `, data)
    // console.log(`getQuestion: ${JSON.stringify(
    //   data,
    //   (_, value) => typeof value === 'bigint' ? value.toString() : value,
    //   2
    // )}`)
  }

  async getQuestionArr(questionId: string) {

    const data = await this.publicClient.readContract({
      abi: CTFAdapterV4abi,
      address: CTF_ADAPTER_CONTRACT,
      functionName: 'questions',
      args: [questionId]
    })
    console.log(`${consolePreix} getBatchQuestion: `, data)
  }

  async getReady(questionId: string) {
    const data = await this.publicClient.readContract({
      abi: CTFAdapterV4abi,
      address: CTF_ADAPTER_CONTRACT,
      functionName: 'ready',
      args: [questionId]
    })
    console.log(`${consolePreix} getReady: ${data}`)
  }
}
