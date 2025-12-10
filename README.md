# Polymarket

## 前置只是

### 由早期AMM转Orderbook

Polymarekt早期 采用 基于`LMSR`算法的自动做市商(`AMM`), 实时价格由**公式算出**。

随着平台的发展, 现已改用 **链下订单簿与链上结算**的模式，
买家卖家挂出自己的买单卖单，由平台链下撮合，即实时价格由 **用户的挂单 得出的**。


**实时价格的获取**：

Polymarket提供OpenAPI,可通过传入tokenId(即对应选项Id)来获取对应选项的实时价格：

-  [socket接口](wss://ws-subscriptions-clob.polymarket.com/ws/market)的`best_ask`字段
- [https接口 `/price`](https://docs.polymarket.com/api-reference/pricing/get-market-price)

> tokenId(即为Yes、No生成对应的唯一标识，合约内也被称为postionId)


**最终结果的获取**:

最终的结果由 `UMA Optimistic Oracal预言机` 来公布

Oracal最终结果来自: 调用 `ctf-adapter`合约的`getExpectedPayouts`方法来读取结果 如: `[0,1]`

> 以太坊没有小数，因此 0.5 用分数表示，例如 1/2 == 0.5
> 在ConditionalToken合约中 payoutNumerators 和 payoutDenominator 方法可获取需要的分子和分母值

<!--
- Polymarket的CLOB貌似未开源(clob.polymarket.com)
  - 相关开源地址:
    - [poly-market-maker](https://github.com/Polymarket/poly-market-maker): Polymarket CLOB 的做市商策略有AMM/Bands
    - [py-clob-client](https://github.com/Polymarket/py-clob-client): Polymarket CLOB的python client
    - [clob-client](https://github.com/Polymarket/clob-client):Polymarket CLOB的typescript client
- 结果裁决: 持有UMA代币的用户可以投票裁决结果 -->

### ERC1155

[EIP-1155 多代币标准](https://eips.ethereum.org/EIPS/eip-1155)与ERC20和ERC721一样都是代币标准

>代币标准是一组代币必须**遵循和实现的规则与函数**

[ERC-1155 的功能和特点](https://ethereum.org/zh/developers/docs/standards/tokens/erc-1155)：

- 批量传输：通过一次合约调用传输多种资产。
- 批量查询余额：在一次调用中获取多个资产的余额。
- 批量审批：审批同一地址的所有代币。
- Hook：接收代币的钩子函数。
- 支持非同质化代币：如果供应量仅为 1，将其作为非同质化代币处理。
- 安全转账规则：安全转账规则集

总结:

- ERC20(同质化代币): 有数量，token 与 token 之间不区分唯一性
- ERC721(非同质化代币): 每个 token 都带有 tokenId，体现唯一性，数量永远为 1
- ERC1155: 每个tokenId**代表一类资产**， 可以是 1 个或多个
  - 当某个 tokenId 数量为 1 时，行为类似 ERC721
  - 当某个 tokenId 数量 > 1 时，行为类似 ERC20
  - 当多个 tokenId 数量多个时 表现则像 多种ERC20的集合


### Conditional Token 条件代币

Conditional Tokens（条件代币） 是基于ERC1155封装，主要用于 预测市场、事件衍生品 和 风险对冲。
最早由 Gnosis 推出，现在被很多协议（如预测市场）采用。

通俗的讲就是 Conditional Token 把“一个事件的结果” 变成 可交易的代币

比如 "明天BTC会不会涨？" 它有两个 结果 Yes/No
Conditional Tokens 就会把你的钱(collateral Token) "拆分"成两个ERC1155代币：

- BTC涨-Yes Token
- BTC不会涨-No Token

> collateral Token: 抵押代币 一般为稳定币，polymarket为 usdc

例如：
1个usdc的抵押物 变成 两个条件代币，分给两个人，结果出来后 BTC涨了
持有Yes Token的人就可以从 Conditional Tokens 合约 中兑换出 1个usdt的抵押物
No Toekn 则 一文不值



<!-- 有启发的例子：
  假设用户Bob和Alice都抵押了10个代币，
  获取A,B,C三种预测选项的LP都是10，
  然后Bob把C的LP转给了Alice，作为交换，
  Alice把A的LP转给了Bob，这时候Bob持有20个A的LP，
  10个B的LP以及0个C的LP，而Alice持有0个A的LP，
  10个B的LP，20个C的LP。

  一段时间后，Oracle回写结果为`[1,1,8]`，
  也就是A的权重是1，B的权重是1，C的权重是8。
  这时候Bob和Alice就可以调用redeemPositions来兑换奖励。
  其中Bob得到的奖励为`(1 * 20+1 * 10+8 * 0)/(20 * 1+20 * 1+20 * 8) * 20 = 3`个代币，
  Alice得到的奖励为`0 * 1+10 * 1+20 * 8)/(20 * 1+20 * 1+20 * 8) * 20 = 17`个代币。
  Bob亏了7个代币，Alice挣了7个代币。
-->


## 涉及的合约

> ctf的含义Conditional Tokens Framework

- **ctf-adapter合约**
  - 用于创建问题的合约，创建一个问题后用户即可对答案投注 (涉及预言机oracle)
  - [源码](https://github.com/Polymarket/uma-ctf-adapter)
  - 线上正在运行:
    - v4: `0x65070BE91477460D8A7AeEb94ef92fe056C2f2A7`
    - v3: `0x157Ce2d672854c848c9b79C49a8Cc6cc89176a49`
    - v2: `0x6A9D222616C90FcA5754cd1333cFD9b7fb6a4F74`
  - adpater对应流程:
    ![adpater](./img/adpater.png)

- **TF-Exchange合约**: **Polymarket上用户投注一个问题的答案后会得到ERC1155的token**, 该合约就是用于 ERC1155 资产与 ERC20 抵押资产之间的交换
  - [源码](https://github.com/Polymarket/ctf-exchange)
  - Polymarket的线上地址: `0x4bFb41d5B3570DeFd03C39a9A4D8dE6Bd8B8982E`

- **条件代币合约** conditional-tokens-contracts:(是一种通用的非Polymarket自有的, **继承 ERC-1155**)
  - [gnosis conditional token源码](https://github.com/gnosis/conditional-tokens-contracts)
  - Polymarket fork自 gnosis的conditional-tokens-contracts: [源码](https://github.com/Polymarket/conditional-tokens-contracts)
  - ⭐️主要查看该文档: <https://conditional-tokens.readthedocs.io/en/latest/developer-guide.html>
  - Polymarket上的 conditionalToken地址: `0x4D97DCd97eC945f40cF65F87097ACe5EA0476045`


- **FeeModule 合约**: 用户选择某个选项下注时会触发该合约的`matchOrders`
  - [源码](https://github.com/Polymarket/exchange-fee-module)
  - Polymarket上的地址: `0xE3f18aCc55091e2c48d883fc8C8413319d4Ab7b0`


- 多选项涉及的合约
  - NegRiskOperator 合约: 非yes/no才需使用 可变为三种结果或多组`yes/no`, 用于多结果市场
     - 互斥的二元市场 统一成一个单一的多结果市场结构。
     - 所谓的 互斥二元市场，是指一组二元的 YES/NO 市场，
     - 其中只有一个市场会被解析为 true。
     - 与 UmaCtfAdapter 配合使用
     - [源码](https://github.com/Polymarket/neg-risk-ctf-adapter)
     - Polymarket的线上地址: [`0x71523d0f655B41E805Cec45b17163f528B59B820`](https://polygonscan.com/address/0x71523d0f655B41E805Cec45b17163f528B59B820)


- 第三方
  - OptimisticOracle 合约
    - 线上地址:
      - proxy合约 `0x2C0367a9DB231dDeBd88a94b4f6461a6e47C58B1` proxy ManagedOptimisticOracleV2合约
      - 真实ManagedOptimisticOracleV2合约`0x3555e39A1264f5f8Febc129eBBb909F3Ea299936`
    - [ManagedOptimisticOracleV2 源码](https://github.com/UMAprotocol/managed-oracle)
    - 文档: https://docs.uma.xyz/

<!-- _AMOY_CONTRACTS = &Contracts{
  Exchange:         common.HexToAddress("0xdFE02Eb6733538f8Ea35D585af8DE5958AD99E40"),
  FeeModule:        common.HexToAddress("0xE3f18aCc55091e2c48d883fc8C8413319d4Ab7b0"),
  NegRiskExchange:  common.HexToAddress("0xC5d563A36AE78145C45a50134d48A1215220f80a"),
  NegRiskFeeModule: common.HexToAddress("0xB768891e3130F6dF18214Ac804d4DB76c2C37730"),
  NegRiskAdapter:   common.HexToAddress("0xd91E80cF2E7be2e162c6513ceD06f1dD0dA35296"),
  Collateral:       common.HexToAddress("0x9c4e1703476e875070ee25b56a58b008cfb8fa78"),
  Conditional:      common.HexToAddress("0x69308FB512518e39F9b16112fA8d994F4e2Bf8bB"),
}

_MATIC_CONTRACTS = &Contracts{
  Exchange:         common.HexToAddress("0x4bFb41d5B3570DeFd03C39a9A4D8dE6Bd8B8982E"),
  FeeModule:        common.HexToAddress("0xE3f18aCc55091e2c48d883fc8C8413319d4Ab7b0"),
  NegRiskExchange:  common.HexToAddress("0xC5d563A36AE78145C45a50134d48A1215220f80a"),
  NegRiskFeeModule: common.HexToAddress("0xB768891e3130F6dF18214Ac804d4DB76c2C37730"),
  NegRiskAdapter:   common.HexToAddress("0xd91E80cF2E7be2e162c6513ceD06f1dD0dA35296"),
  Collateral:       common.HexToAddress("0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174"),
  Conditional:      common.HexToAddress("0x4D97DCd97eC945f40cF65F87097ACe5EA0476045"),
} -->
## 流程

**创建问题**

- 问题创建者 触发 `CTF-adapter`合约的 `Initialize`方法
- Initialize会调用 ConditionalTokens 合约 和 oracle预言机询价
- 会生成 questionId 和 conditionalId

```mermaid
flowchart LR
  问题创建者--> Initialize
  Initialize --> prepareCondition
  Initialize --> requestPrice
  requestPrice --> 向oracle合约请求价格
  prepareCondition --> init["初始化ConditionalToken—(conditionId)"]

subgraph CTFAdapter
  Initialize
end

subgraph ConditionalTokens
  prepareCondition
end
subgraph optimisticOracle
  requestPrice
end
```

**用户投注**

- 用户下注  触发 `matchOrders`
  抽出用户抵押token(Polymarkest上是usdc)
- 用户投注后会得到一个 ERC1155 的 token
  - 该token 的 tokenId 为 用户的选项id(posiionId)

```mermaid
flowchart LR
  user -- 下注 --> matchOrders
  matchOrders --> exMatchOrders["matchOrders"]

  exMatchOrders --> splitPosition


subgraph FeeModule
  matchOrders
end
subgraph CTFExchange
  exMatchOrders
end
subgraph ConditionalTokens
  splitPosition
end
```


## 先举个🌰

Polymarket的[【Hornets vs Nets】](https://polymarket.com/sports/nba-2026/games/week/3/nba-cha-bkn-2025-12-01)的这场比赛


<img width="400" src="./img/nba-cha-bkn.png">

找到这场比赛的交易地址: [0xf0bbe3230f5f5c095c576373fef9aa74fe96dd31dd973f347923e140efb40b3b](https://polygonscan.com/tx/0xf0bbe3230f5f5c095c576373fef9aa74fe96dd31dd973f347923e140efb40b3b)

根据区块浏览器日志收集到的数据


- [比赛的创建tx](https://polygonscan.com/tx/0xf0bbe3230f5f5c095c576373fef9aa74fe96dd31dd973f347923e140efb40b3b)： `0xf0bbe3230f5f5c095c576373fef9aa74fe96dd31dd973f347923e140efb40b3b`
- [用户下注Nets的tx](https://polygonscan.com/tx/0x30e527e17e9af9b4642a67cce5f68bf9c753f88c055e46ee140d4d1c2977781b): `0x30e527e17e9af9b4642a67cce5f68bf9c753f88c055e46ee140d4d1c2977781b`
- [用户获胜后赎回的tx](https://polygonscan.com/tx/0x4042fa7fe9c1bb30a5c75a498a0ec3bd6bb9baf0d6d959a73aa1490c8123515b): `0x4042fa7fe9c1bb30a5c75a498a0ec3bd6bb9baf0d6d959a73aa1490c8123515b`
- questionId: `0xedd5353fdb5de9995a076f0f724c02343076850926aaa70dbc3b0ab0bf32c34c`
- conditionId: `0x7c912cf98ee6392b8b7bfad10bf1f359e2731623fff74b4e2db99a033000c597`
- collateralToken: `0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174` -> USDC的token地址
- 1为 `Hornets`, 2为 `Nets`
  - indexSet:1: `0x1`
  - indexSet:2: `0x2`
  - collectionId:1:`0x5f62d09efc2a252d03f86e461adcdabc5978d4f8e0707fd7b0315c79b4fc2c5c`
  - collectionId:2: `0x49ffe8b4970722b12c61816ff53f93e3b5b4ca1e1a0a3b12ee7c2eeb9e764818`
  - posiionId:1: `103542773619016675320506893295234124036638451638638448214503860084637467752623`
  - posiionId:2: `94720905132126903163376757708234484688819818251319891882691445244814076150013`

```
用户购买Nets
  Nets 37¢  -> -5.00$
比赛结束
  最后Nets获胜 赎回 +$13.51
```

## 创建阶段

### `CTF-adpter`合约的 `Initialize`方法

> [源码](https://github.com/Polymarket/uma-ctf-adapter/blob/8b76cc9e0d46c6f7450a0adb0ddc0f5b0568c9cc/src/UmaCtfAdapter.sol#L88-L116)

```sol
function initialize(
    bytes memory ancillaryData,
    address rewardToken,
    uint256 reward,
    uint256 proposalBond,
    uint256 liveness
) external returns (bytes32 questionID) {
    if (!collateralWhitelist.isOnWhitelist(rewardToken)) revert UnsupportedToken();
    bytes memory data = AncillaryDataLib._appendAncillaryData(msg.sender, ancillaryData);
    if (ancillaryData.length == 0 || data.length > MAX_ANCILLARY_DATA) revert InvalidAncillaryData();
    questionID = keccak256(data);
    if (_isInitialized(questions[questionID])) revert Initialized();
    uint256 timestamp = block.timestamp;
    // Persist the question parameters in storage
    _saveQuestion(msg.sender, questionID, data, timestamp, rewardToken, reward, proposalBond, liveness);
    // Prepare the question on the CTF
    // ConditionalTokens 中的prepareCondition
    ctf.prepareCondition(address(this), questionID, 2);
    // Request a price for the question from the OO
    _requestPrice(msg.sender, timestamp, data, rewardToken, reward, proposalBond, liveness);
    // 触发事件 用户可自行监听该事件来看新的比赛合约
    emit QuestionInitialized(questionID, timestamp, msg.sender, data, rewardToken, reward, proposalBond);
}
```

初始化一个问题（question）。
以原子方式将该问题添加到 Adapter 中，在 ConditionalTokens 框架上进行准备（prepare），并向 `OO` 请求价格。
如果提供了奖励（reward），调用者必须已批准（approve）Adapter 作为代扣方，
并且拥有足够的 rewardToken 来支付价格请求费用。

使用 Adapter 作为 oracle，并将 outcome slot 数量(即结果的数量)固定为 2 来准备（prepare）该 condition。

- `initialize` 方法有五个参数:
  - `ancillaryData`: 用于解析问题(question)的数据, 传入给oracle预言机
  - `rewardToken`(address): 用于支付奖励和free费用的ERC20代币地址
  - `reward`(uint256): 提供给成功的 `OO` 提案者的奖励。必须谨慎选择，以便恰当地对 `OO` 提案者**提供经济激励**
  - `proposalBond`: `OO` 提案者/争议者必须提交的保证金。
    - 如果为 0，则使用 `OO` 的默认保证金。
    - 该值必须谨慎设置，以便对 OO 的提案者和争议者提供适当的经济激励。
    - 预计将保障大量价值的问题应考虑设置更高的提案保证金
  - `liveness`: OO 的存活期（liveness period），单位为秒。
    - 如果为 0，则使用默认的 2 小时存活期。
    - 该值必须根据问题所承载的价值谨慎设置。
    - 预计将保障大量价值的问题应考虑设置更长的存活期。
- 输出(返回)的数据:
  - questionID: 创建的问题id

> - `OO` 指的是 Optimistic Oracle（乐观预言机），通常指 UMA 协议（UMA Protocol）中的 `Optimistic Oracle`
> - 上面的uint256转u 计算: = `x/10^6`


### 解析例子

以 上面的[【Hornets vs Nets】](https://polygonscan.com/tx/0xf0bbe3230f5f5c095c576373fef9aa74fe96dd31dd973f347923e140efb40b3b)为例， 入参为

```json
{
  "ancillaryData": "0x713a207469746c653a20486f726e6574732076732e204e6574732c206465736372697074696f6e3a20496e20746865207570636f6d696e67204e42412067616d652c207363686564756c656420666f7220446563656d626572203120617420373a3330504d2045543a0a49662074686520486f726e6574732077696e2c20746865206d61726b65742077696c6c207265736f6c766520746f2022486f726e657473222e0a496620746865204e6574732077696e2c20746865206d61726b65742077696c6c207265736f6c766520746f20224e657473222e0a4966207468652067616d6520697320706f7374706f6e65642c2074686973206d61726b65742077696c6c2072656d61696e206f70656e20756e74696c207468652067616d6520686173206265656e20636f6d706c657465642e0a4966207468652067616d652069732063616e63656c656420656e746972656c792c2077697468206e6f206d616b652d75702067616d652c2074686973206d61726b65742077696c6c207265736f6c76652035302d35302e0a54686520726573756c742077696c6c2062652064657465726d696e6564206261736564206f6e207468652066696e616c2073636f726520696e636c7564696e6720616e79206f76657274696d6520706572696f64732e206d61726b65745f69643a20373033313936207265735f646174613a2070313a20302c2070323a20312c2070333a20302e352e20576865726520703120636f72726573706f6e647320746f204e6574732c20703220746f20486f726e6574732c20703320746f20756e6b6e6f776e2f35302d35302e2055706461746573206d61646520627920746865207175657374696f6e2063726561746f7220766961207468652062756c6c6574696e20626f61726420617420307836353037304245393134373734363044384137416545623934656639326665303536433266324137206173206465736372696265642062792068747470733a2f2f706f6c79676f6e7363616e2e636f6d2f74782f3078613134663031623131356334393133363234666333663530386639363066346465613235323735386537336332386635663037663865313964376263613036362073686f756c6420626520636f6e736964657265642e",
  "rewardToken": "0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174"
  "reward": 2000000,
  "proposalBond": 500000000,
  "liveness": 0
}
```

- rewardToken: 奖励的token合约地址(这里是usdc的合约地址)
- reward: `2000000 / 10^6 = 2u`
- proposalBond: `500000000/10^6 = 500u`
- liveness: `OO` 的存活期0，则使用默认的 2 小时存活期
- **ancillaryData**使用 [uint256 to string](https://blockchain-tool.vercel.app/general/uint256-converter) 转化后得到

```txt
q: title: Hornets vs. Nets, description: In the upcoming NBA game, scheduled for December 1 at 7:30PM ET:
If the Hornets win, the market will resolve to "Hornets".
If the Nets win, the market will resolve to "Nets".
If the game is postponed, this market will remain open until the game has been completed.
If the game is canceled entirely, with no make-up game, this market will resolve 50-50.
The result will be determined based on the final score including any overtime periods. market_id: 703196 res_data: p1: 0, p2: 1, p3: 0.5. Where p1 corresponds to Nets, p2 to Hornets, p3 to unknown/50-50. Updates made by the question creator via the bulletin board at 0x65070BE91477460D8A7AeEb94ef92fe056C2f2A7 as described by https://polygonscan.com/tx/0xa14f01b115c4913624fc3f508f960f4dea252758e73c28f5f07f8e19d7bca066 should be considered.
```

- questionID的计算: [`ma-ctf-adapter`合约源码内](https://github.com/Polymarket/uma-ctf-adapter/blob/8b76cc9e0d46c6f7450a0adb0ddc0f5b0568c9cc/src/UmaCtfAdapter.sol#L97):

```sol
bytes memory data = AncillaryDataLib._appendAncillaryData(msg.sender, ancillaryData);
questionID = keccak256(data)

简化后:
questionID = keccak256(ancillaryData+",initializer:"+_toUtf8BytesAddress(msg.sender))
```

- `msg.sender`为调用合约的地址`0x91430cad2d3975766499717fa0d66a78d814e5c5`(需全小写)

```js
questionID =  keccak256(ancillaryData+uint256Converter(",initializer:91430cad2d3975766499717fa0d66a78d814e5c5"))
// questionID: 0xedd5353fdb5de9995a076f0f724c02343076850926aaa70dbc3b0ab0bf32c34c
```

> 采用工具:
> - [keccak256](https://blockchain-tool.vercel.app/hash/keccak256)
> - [uint256Converter](https://blockchain-tool.vercel.app/general/uint256-converter)



[从log日志](https://polygonscan.com/tx/0xf0bbe3230f5f5c095c576373fef9aa74fe96dd31dd973f347923e140efb40b3b#eventlog)可看出触发相应的事件:

- 由`ctf.prepareCondition`触发的
  - **ConditionPreparation**
    - 可查看到对应的`conditionId`/`oracle`/`questionId` 由ConditionalToken合约触发
      - ⚠️ 注意这里的oracle 显示的是 `CTF-adpter`合约 而不是 真实的 optimisticOracle 合约地址
  - **Transfer**转账: 从 创建问题的账号 转账给 `CTF-adpter`合约 2u(因为`reward`为2u)
  - **Approval**授权: 创建问题的账号 授权给 `CTF-adpter`合约, 让其可支配 存入合约的资产
    - value： `115792089237316195423570985008687907853269984665640564039457584007912472260291`
      - 不是说授权这么多u给合约而是**无限制授权** 该值为 `2^256-1`
      - `approve(spender, type(uint256).max)`
      - 这里授权的是用户存入`CTF-adpter`合约的金额，无限制授权没什么问题, 因为金额就那么点(刚刚转入的金额)
  - **Transfer**转账: 从 `CTF-adpter`合约 转账到 `optimisticOracle` 合约 2u
    - `optimisticOracle` 合约 `0x2C0367a9DB231dDeBd88a94b4f6461a6e47C58B1`
    - ⚠️ 这个才是真实的optimisticOracle 合约地址， 由`CTF-adpter`合约调用其他合约传的oracle都指向自己
    - [ManagedOptimisticOracleV2 源码](https://github.com/UMAprotocol/managed-oracle)
  - **Approval**授权: `CTF-adpter`合约 授权给 optimisticOracle 合约, 让其可支配 存入合约的资产
    - 无限制授权
- 由`_requestPrice`触发的
  - RequestPrice: 由`optimisticOracle` 合约发出
- `emit QuestionInitialized`触发
  - `QuestionInitialized` `CTF-adpter`合约发出
- `LogFeeTransfer`: polygon链特有的MRC20合约发出——属于 Polygon 特有设计
  -  Polygon EVM 自动发出的事件，不是普通合约
  -  Polygon的[MRC20](https://polygonscan.com/address/0x0000000000000000000000000000000000001010)， polygon链官方合约[源码](https://github.com/0xPolygon/pos-contracts)

> “合约调用合约”是不存在独立的 Transaction Hash 继而查不到ConditionPreparation的tx


### ConditionalToken的prepareCondition方法

> [源码](https://github.com/Polymarket/conditional-tokens-contracts/blob/master/contracts/ConditionalTokens.sol#L65-L73)

```sol
/// @dev 该函数通过初始化与该条件关联的赔付向量来准备一个 condition。
/// @param oracle 被指定用于为该 condition 汇报结果的账户。
/// @param questionId 由 oracle 用来回答的问题的唯一标识符。
/// @param outcomeSlotCount 该 condition 使用的结果槽（outcome slots）数量。不得超过 256。
function prepareCondition(address oracle, bytes32 questionId, uint outcomeSlotCount) external {
  // Limit of 256 because we use a partition array that is a number of 256 bits.
  require(outcomeSlotCount <= 256, "too many outcome slots");
  require(outcomeSlotCount > 1, "there should be more than one outcome slot");
  bytes32 conditionId = CTHelpers.getConditionId(oracle, questionId, outcomeSlotCount);
  require(payoutNumerators[conditionId].length == 0, "condition already prepared");
  payoutNumerators[conditionId] = new uint[](outcomeSlotCount);
  emit ConditionPreparation(conditionId, oracle, questionId, outcomeSlotCount);
}
```

三个参数

- `oracle`: 条件(问题)结果的帐户(Polymarket中传入的是 `ctf-adapter`合约地址)
  - 即此预言机地址会提供此问题的结果
- `questionId`: 需要由预言机回答的问题的标识符 (Polymarket中由Initialize调用时创建)
- `outcomeSlotCount`: 此条件(问题)应使用的结果数量(Polymarket中默认传2 即问题有2个答案)

该方法无返回 可通过ConditionalToken的`getConditionId` 来获取
`getConditionId`的参数也和 `prepareCondition`一样

```sol
// oracle: address
// questionId: uint256
// outcomeSlotCount: uint256
keccak256(abi.encodePacked(oracle, questionId, outcomeSlotCount))
```

以上面的例子为例

- oracle = `0x65070be91477460d8a7aeeb94ef92fe056c2f2a7` (这里为`CTF-adpter`合约)
- questionId = `0xedd5353fdb5de9995a076f0f724c02343076850926aaa70dbc3b0ab0bf32c34c`
- outcomeSlotCount = `2`
  - 由于 outcomeSlotCount为uint25类型不足补0,最终取`0x0000000000000000000000000000000000000000000000000000000000000002`

计算得到 conditionId = `0x7c912cf98ee6392b8b7bfad10bf1f359e2731623fff74b4e2db99a033000c597`


- [keccak256](https://blockchain-tool.vercel.app/hash/keccak256)



## 投注阶段


在Polymarket上大概流程(仅考虑Yes和No的情况)

1. 用户使用 collateral Token(抵押代币，一般为稳定币) 下注某个事件的结果为 `No` 10u，此时占比37% —— taker
2. 此时会匹配 该事件对应的挂单 为 `Yes` 的用户(可能为多人)需要匹配占比到63% —— maker(可多人 为一个数组)
   - 总价值为 `10/0.37*0.63 ≈ 17.027u `
3. 将 taker和 maker的 抵押代币 转给Conditional Token 条件代币 合约里
   - 总价值 10u + 17.027u = 27.027u
4. 调用  Conditional Token 条件代币合约的 splitPosition方法
   - 将 抵押代币转换为 两种 Conditional Tokens 的条件代币
   - Yes 条件代币  27.027个，真实价值未定，获胜则值 27.027u
   - No 条件代币  27.027个，真实价值未定，获胜则值 27.027u
5. 将 Yes 选项的条件代币 转给 maker用户
   - 此时 make用户手里 有 yes条件代币  27.027个
6. 将 No 选项的条件代币 转给 taker用户 即下单用户
   - 此时 taker用户手里 有 no条件代币  27.027个
7. 此时 结果出来 No选项获获胜
   - 则 taker用户可以将 no条件代币从 Conditional Token 条件代币 合约 兑换出抵押物代币 27.027u

> 对于 Conditional Token 条件代币 合约来说 只是 将 27.027u视作的抵押物


### FeeModule合约的MatchOrders

`FeeModule`合约的`MatchOrders`: [源码](https://github.com/Polymarket/exchange-fee-module/blob/ff716b0cf79cd37101ff7c5ddc0595276d9006ae/src/FeeModule.sol#L42)

```sol
function matchOrders(
    Order memory takerOrder,
    Order[] memory makerOrders,
    uint256 takerFillAmount,
    uint256 takerReceiveAmount,
    uint256[] memory makerFillAmounts,
    uint256 takerFeeAmount,
    uint256[] memory makerFeeAmounts
) external onlyAdmin {
    // Match the orders on the exchange
    exchange.matchOrders(takerOrder, makerOrders, takerFillAmount, makerFillAmounts);

    // taker退款费用
    _refundTakerFees(takerOrder, takerFillAmount, takerReceiveAmount, takerFeeAmount);
    // maker 退款费用
    _refundMakerFees(makerOrders, makerFillAmounts, makerFeeAmounts);
}
```

`ctf-exchange`的`matchOrders`: [源码](https://github.com/Polymarket/ctf-exchange/blob/1354de68752a065b7af8c0b004aeba2b16cf25a1/src/exchange/mixins/Trading.sol#L132C5-L173C6)

```sol
function _matchOrders(
    Order memory takerOrder,
    Order[] memory makerOrders,
    uint256 takerFillAmount,
    uint256[] memory makerFillAmounts
) internal {
    uint256 making = takerFillAmount;

    (uint256 taking, bytes32 orderHash) = _performOrderChecks(takerOrder, making);
    (uint256 makerAssetId, uint256 takerAssetId) = _deriveAssetIds(takerOrder);

    // Transfer takerOrder making amount from taker order to the Exchange
    _transfer(takerOrder.maker, address(this), makerAssetId, making);

    // Fill the maker orders
    _fillMakerOrders(takerOrder, makerOrders, makerFillAmounts);

    taking = _updateTakingWithSurplus(taking, takerAssetId);
    uint256 fee = CalculatorHelper.calculateFee(
        takerOrder.feeRateBps, takerOrder.side == Side.BUY ? taking : making, making, taking, takerOrder.side
    );

    // Execute transfers

    // Transfer order proceeds post fees from the Exchange to the taker order maker
    _transfer(address(this), takerOrder.maker, takerAssetId, taking - fee);

    // Charge the fee to taker order maker, explicitly transferring the fee from the Exchange to the Operator
    _chargeFee(address(this), msg.sender, takerAssetId, fee);

    // Refund any leftover tokens pulled from the taker to the taker order
    uint256 refund = _getBalance(makerAssetId);
    if (refund > 0) _transfer(address(this), takerOrder.maker, makerAssetId, refund);

    emit OrderFilled(
        orderHash, takerOrder.maker, address(this), makerAssetId, takerAssetId, making, taking, fee
    );

    emit OrdersMatched(orderHash, takerOrder.maker, makerAssetId, takerAssetId, making, taking);
}

```

> 用户下市价单即为taker 吃单者
> maker为 挂单者


- `takerOrder`(`Order memory`): 为下单用户的订单信息 —— (吃单方，需要被撮合的主动订单)
- `makerOrders` (`Order[] memory`): 挂单用户的订单信息 —— (挂单方，被用于与主动订单进行撮合的一组 Maker)
- `takerFillAmount`(`uint256`): taker订单上填写的金额(以 maker 资产计量)
- `takerReceiveAmount`(`uint256`): taker订单 如果获胜 接收得到的金额
- `makerFillAmounts`(`uint256[] memory`): maker 需要匹配的金额
- `takerFeeAmount`(`uint256`): 向taker收取的手续费
- `makerFeeAmounts`(`uint256[] memory`): 向各个 Maker 订单收取的手续费数组


> takerFillAmount、takerReceiveAmount 和 makerFillAmounts 三个字段间的关系
> `takerFillAmount+ makerFillAmounts = takerReceiveAmount`
> takerFillAmount 下单用户的金额 如 4.999u 37¢(37%)
> makerFillAmounts 匹配taker金额的maker 金额 = 4.999/37 * 63 = 8.513513u 63¢(63%)
> 如果获胜 应得 takerReceiveAmount 13.513512u(获胜即吃到maker的金额)

例子中的传参

[tx 哈希: 0x30e527e17e9af9b4642a67cce5f68bf9c753f88c055e46ee140d4d1c2977781b](https://polygonscan.com/tx/0x30e527e17e9af9b4642a67cce5f68bf9c753f88c055e46ee140d4d1c2977781b#eventlog)


```json
{
  "takerOrder": {
    "salt": 52717280585,
    "maker": "0x255F3a318200F82D04C44BD9d7e46b5f0b707d08",
    "signer": "0x7f9a04bfb9CE2fA6A2A2e78Cd38D3961d198fB68",
    "taker": "0x0000000000000000000000000000000000000000",
    "tokenId": "94720905132126903163376757708234484688819818251319891882691445244814076150013",
    "makerAmount": 5000000, // 5 U
    "takerAmount": 13513500, // 13.5135 U 此时 Nets的频率为 37¢  5/37*100 = 13.5..
    "expiration": 0,
    "nonce": 0,
    "feeRateBps": 0,
    "side": 0,
    "signatureType": 2,
    "signature": "0x747c51b1ed0d518a87442df700b762c164adb5d5ba958b605513f06be95802d90c80a6faba8703790c7e41a0205de0bde4d24483f204888d8cf21dc5f0f31c801b"
  },
  "makerOrders": [
    {
      "salt": 114133571643,
      "maker": "0x6a2491e7275cd3d32559bDa63A1859feB6cd3845",
      "signer": "0xF9B496660dbC036b0dD11456e7b3271c07223CF0",
      "taker": "0x0000000000000000000000000000000000000000",
      "tokenId": "103542773619016675320506893295234124036638451638638448214503860084637467752623",
      "makerAmount": 15750000,
      "takerAmount": 25000000,
      "expiration": 0,
      "nonce": 0,
      "feeRateBps": 0,
      "side": 0,
      "signatureType": 2,
      "signature": "0x8b68d5c82e061e96099878bfe364094e63c3986dc093ae49aa48f28f97088be37669133b1dd9b0a61f418953bd58c75dc278d9cba67483ec3bdd1f6a759bcd2b1c"
    }
  ],
  "takerFillAmount": 4999999,
  "takerReceiveAmount": 13513512,
  "makerFillAmounts": 8513513,
  "takerFeeAmount": 0,
  "makerFeeAmounts": 0
}
```


- `taker` 为下单用户的信息
  - `maker`: Polymarket 为用户创建的账户地址
  - `taker`: 一般为0
  - `signer`用户真实的钱包地址
  - `tokenId` 选择的选项 tokenId(positionId)
- `maker` 挂单信息

### ConditionalTokens 的 splitPosition方法

[ConditionalTokens 的 splitPosition方法](https://github.com/Polymarket/conditional-tokens-contracts/blob/a927b5a52cf9ace712bf1b5fe1d92bf76399e692/contracts/ConditionalTokens.sol#L105C14-L163)


```sol
/// @dev 此函数用于拆分仓位(position)。如果是从抵押品(collateral)进行拆分，
///      合约将尝试从 调用者 转移 `amount` 数量的 抵押品(collateral) 到 本合约。
///      否则，合约将 销毁(burn) 调用者 在被 拆分 仓位(position) 中持有的、价值 `amount` 的 EIP-1155 代币（stake）。
///      无论是哪种情况，只要操作成功，都会在目标拆分仓位中为调用者铸造（mint）数量为 `amount` 的份额。
///      如果转账、铸造或销毁中的任一步失败，整个交易都会回滚(revert)。
///      如果给定的 partition（划分）是无意义的（trivial）、无效的，
///      或者引用的槽位数量超过该 condition 所预设的最大槽位数量，
///      交易同样会回滚。
///
/// @param collateralToken 作为仓位 抵押品的Token 地址。
///
/// @param parentCollectionId 被拆分仓位与目标仓位共同所属的 outcome 集合 ID
///                           可能为 null，此时只共享抵押品
///
/// @param conditionId 要进行拆分的条件（condition）的 ID
///
/// @param partition 用于表示该条件下各个结果槽（outcome slots）的**不相交索引集合数组**。
///                  这些集合必须构成一个**非平凡分区**。
///                  例如：A|B 和 C 是合法的，但 A|B 和 B|C 是不合法的（因为它们有交集）。
///                  数组中的每个元素都是一个数字，它与 condition 一起唯一表示某个 outcome 集合
///                  示例：0b110 表示 A|B，0b010 表示 B
///
/// @param amount 要拆分的抵押品或 仓位 数量。
function splitPosition(
    IERC20 collateralToken,
    bytes32 parentCollectionId,
    bytes32 conditionId,
    uint[] calldata partition,
    uint amount
) external {
    require(partition.length > 1, "got empty or singleton partition");
    uint outcomeSlotCount = payoutNumerators[conditionId].length;
    require(outcomeSlotCount > 0, "condition not prepared yet");

    // 对于有4个结果的情况，fullIndexSet的0b1111；对于5个为是0b11111...
    uint fullIndexSet = (1 << outcomeSlotCount) - 1;
    //  freeIndexSet 初始值为整个完整的集合
    uint freeIndexSet = fullIndexSet;
    // 这个循环用于检查 所有条件集合 是否互不相交（同一个结果不会同时属于多个集合）
    uint[] memory positionIds = new uint[](partition.length);
    uint[] memory amounts = new uint[](partition.length);
    for (uint i = 0; i < partition.length; i++) {
        uint indexSet = partition[i];
        require(indexSet > 0 && indexSet < fullIndexSet, "got invalid index set");
        require((indexSet & freeIndexSet) == indexSet, "partition not disjoint");
        freeIndexSet ^= indexSet;
        positionIds[i] = CTHelpers.getPositionId(collateralToken, CTHelpers.getCollectionId(parentCollectionId, conditionId, indexSet));
        amounts[i] = amount;
    }

    if (freeIndexSet == 0) {
        // 在此分支中，对该条件的 全部结果集合 进行划分
        if (parentCollectionId == bytes32(0)) {
            require(collateralToken.transferFrom(msg.sender, address(this), amount), "could not receive collateral tokens");
        } else {
          // 销毁
          _burn(
              msg.sender,
              CTHelpers.getPositionId(collateralToken, parentCollectionId),
              amount
          );
        }
    } else {
        // 在此分支中，对该条件的子集 进行划分。
        // 例如，对于一个具有三个结果 A、B 和 C 的条件，此分支
        // 允许将一个仓位 $:(A|C) 拆分为两个仓位 $:(A) 和 $:(C)。
        _burn(
            msg.sender,
            CTHelpers.getPositionId(collateralToken,
                CTHelpers.getCollectionId(parentCollectionId, conditionId, fullIndexSet ^ freeIndexSet)),
            amount
        );
    }

    // 批量mint
    _batchMint(
        msg.sender,
        // position ID 是 ERC1155的Token Id
        positionIds,
        amounts,
        ""
    );
    emit PositionSplit(msg.sender, collateralToken, parentCollectionId, conditionId, partition, amount);
}

```

例子中的传参

```
{
  "collateralToken": "0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174",
  "parentCollectionId": "0x0000000000000000000000000000000000000000000000000000000000000000"
  "conditionId": "0x7c912cf98ee6392b8b7bfad10bf1f359e2731623fff74b4e2db99a033000c597",
  "partition": [1, 2],
  "amount": 13513512
}
```


<!-- ```sol
function getPositionId(IERC20 collateralToken, bytes32 collectionId) internal pure returns (uint) {
    return uint(keccak256(abi.encodePacked(collateralToken, collectionId)));
}

CTHelpers.getCollectionId(parentCollectionId, conditionId, indexSet)
getCollectionId()
``` -->

### MatchOrders的log日志

[从log日志](https://polygonscan.com/tx/0x30e527e17e9af9b4642a67cce5f68bf9c753f88c055e46ee140d4d1c2977781b#eventlog)可看出触发相应的事件:


- Transfer: `taker` 下单用户 转入 `CTFExchange` 合约 `4.999999u` —— 抵押物
- Approve: `taker` 下单用户 授权给 `CTFExchange`合约
- Transfer: `maker` `0x6a2491e7275cd3d32559bDa63A1859feB6cd3845` 转入 `CTFExchange` 合约 `8.513513u`  —— 抵押物
- Approve: `maker` 授权给 `CTFExchange`合约
- Transfer: `CTFExchange`合约 将 taker和maker的费用 转入`ConditionalTokens`合约 `13.513512u`
- Approve: `CTFExchange`合约 授权给 `ConditionalTokens`合约
- 由splitPosition方法触发
  - TransferBatch: 由 `ConditionalTokens`合约的 `_batchMint` 触发 批量mint, ERC1155的token
  - PositionSplit: 此时 `CTFExchange` 合约 在  `ConditionalTokens`合约中有 两种 ERC1155的token数量为 `13.513512`
- TransferSingle: 将 `CTFExchange` 合约持有的 选项的条件代币(`103542773619016675320506893295234124036638451638638448214503860084637467752623`)`13.513512`个 转给 `maker` `0x6a2491e7275cd3d32559bDa63A1859feB6cd3845`
- OrderFilled
- TransferSingle: 将 `CTFExchange` 合约持有的 选项的条件代币(`94720905132126903163376757708234484688819818251319891882691445244814076150013`) 转给 `taker` 即下单的用户
- OrderFilled
- OrdersMatched
- LogFeeTransfer

整个流程下来 下单用户 扣除 `4.999999u` 获得 `13.513512`个某个结果的条件代币

