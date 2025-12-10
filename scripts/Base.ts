import { PublicClient } from 'viem'

export class Base {
  publicClient: PublicClient
  constructor(publicClient: PublicClient) {
    this.publicClient = publicClient
  }
}
