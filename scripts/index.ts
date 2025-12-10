import { http, createPublicClient } from 'viem'
import { polygon } from 'viem/chains'
import { FEE_MODULE_CONTRACT, FeeModule } from './FeeModule'
import { CTF_EXCHANGE_CONTRACT, CTFExchange } from './CTFExchange'
import { CTF_ADAPTER_CONTRACT, CTFAdapter } from './CTFAdapter'
import { CONDITIONAL_TOKENS_CONTRACT, ConditionalToken } from './ConditionalToken'

// ctf adapter contract
// conditional token contract

const publicClient = createPublicClient({
  chain: polygon,
  transport: http() //http('https://polygon-bor-rpc.publicnode.com')
})


async function main() {
  // https://rpc.poolz.finance/polygon
  const blockNumber = await publicClient.getBlockNumber()
  const feeModule = new FeeModule(publicClient)
  const ctfExchange = new CTFExchange(publicClient)
  const ctfAdapter = new CTFAdapter(publicClient)
  const conditionalToken = new ConditionalToken(publicClient)

  console.log(`blockNumber: ${blockNumber}`)

  // 创建问题时由CTF Adapter 返回
  // 进行中的查不到 --- getExpectedPayouts
  // const questionId = '0x212854ee6fe45bd3b511d427f6f0f2c09d18b5822568e7894bec740ccedf9e6d'
  // const questionId = '0x078a460a2809291bfee97e7b835642e2d9f1d2ace4e32e7e37fe7f1246faf441'
  // 已经结束的才查得到结果 --- getExpectedPayouts
  const questionId = '0xedd5353fdb5de9995a076f0f724c02343076850926aaa70dbc3b0ab0bf32c34c'

  // 用户的 polymarket 地址
  const ownerAddress = '0x255F3a318200F82D04C44BD9d7e46b5f0b707d08'
  // 用户的wallet 地址
  const walletAddress = '0x7f9a04bfb9CE2fA6A2A2e78Cd38D3961d198fB68'
  // tokenId即为positionId
  const tokenId = '103542773619016675320506893295234124036638451638638448214503860084637467752623'
  const tokenId2 = '94720905132126903163376757708234484688819818251319891882691445244814076150013'

  console.log('========================== CTF Adapter Contract =============================')
  console.log(`>>>> https://polygonscan.com/address/${CTF_ADAPTER_CONTRACT}`)
  console.log('')

  await ctfAdapter.getOOId()
  await ctfAdapter.getOptimisticOracle()
  await ctfAdapter.getMaxAncillryData()
  await ctfAdapter.getAfetyPeriod()
  await ctfAdapter.getCollateralWhitelist()
  await ctfAdapter.getConditionalTokenFramework()
  await ctfAdapter.getExpectedPayouts(questionId)
  await ctfAdapter.getReady(questionId)
  await ctfAdapter.getQuestion(questionId)
  await ctfAdapter.getQuestionArr(questionId)

  console.log('')
  console.log('========================== Conditional Token Contract =============================')
  console.log(`>>>> https://polygonscan.com/address/${CONDITIONAL_TOKENS_CONTRACT}`)
  console.log('')

  await conditionalToken.balanceOf(ownerAddress, tokenId)

  const conditionalId = await conditionalToken.getConditionId({
    oracle: CTF_ADAPTER_CONTRACT,
    questionId,
    outcomeSlotCount: '0x2', // 2个答案
  })

  await conditionalToken.getOutcomeSlotCount(conditionalId)

  console.log('')
  console.log('========================== CTF Exchange Contract =============================')
  console.log(`>>>> https://polygonscan.com/address/${CTF_EXCHANGE_CONTRACT}`)
  console.log('')

  // 在ctfexchange 合约中 tokenId 即为 用户选择问题的选项 positionId
  const orderHash = '0xc54b3bb76f00c61e4f03b28087fee65f3bb5561875aabfeb78664ebb9781263d'

  await ctfExchange.getConditionalId(tokenId)
  const complement = await ctfExchange.getComplement(tokenId)
  console.log(` └─ Check Complement: ${String(complement) === tokenId2}`)
  const _ownerAddress = await ctfExchange.getSafeAddress(walletAddress)
  console.log(` └─ Check getSafeAddress: ${ownerAddress === _ownerAddress}`)


  await ctfExchange.getCTFAddress()
  await ctfExchange.getOrderStatus(orderHash)
  await ctfExchange.validateTokenId(tokenId)
  await ctfExchange.getCollateral()


  console.log('')
  console.log('========================== Fee Moudle Contract =============================')
  console.log(`>>>> https://polygonscan.com/address/${FEE_MODULE_CONTRACT} `)
  console.log('')

  await feeModule.getCTFAddress()
  await feeModule.getExchangeAddress()
}

main()
