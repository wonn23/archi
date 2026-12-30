import {Injectable} from '@nestjs/common'
import {ConfigService} from '@nestjs/config'
import {InjectRepository} from '@nestjs/typeorm'
import {ChatOpenAI} from '@langchain/openai'
import {OllamaEmbeddings} from '@langchain/ollama'
import {IngestBodyDto} from '@/chat/dto/ingest.dto'
import {Document} from '@langchain/core/documents'
import {RecursiveCharacterTextSplitter} from '@langchain/textsplitters'
import type {Repository} from 'typeorm'
import {ProvisionChunk} from '@/law/entities/provision-chunk.entity'
import {BadRequest} from 'fejl'

@Injectable()
export class ChatService {
  llm: ChatOpenAI
  embeddings: OllamaEmbeddings

  constructor(
    private readonly config: ConfigService,
    @InjectRepository(ProvisionChunk)
    private readonly provisionChunkRepo: Repository<ProvisionChunk>,
  ) {}

  async intit() {
    this.llm = new ChatOpenAI({
      model: 'google/gemma-4-26b-a4b-it:free',
      apiKey: this.config.get<string>('OPENROUTER_API_KEY'),
      configuration: {baseURL: 'https://openrouter.ai/api/v1'},
      temperature: 0,
    })

    this.embeddings = new OllamaEmbeddings({
      model: 'mxbai-embed-large',
      baseUrl: 'http://localhost:11434',
    })
  }

  async ingest(body: IngestBodyDto) {
    const textDocs: Document[] = (body.docs || []).map(
      (d) =>
        new Document({
          pageContent: d.content,
          metadata: {source: d.meta?.source ?? 'inline', ...d.meta},
        }),
    )

    const splitter = new RecursiveCharacterTextSplitter({
      chunkSize: 1000,
      chunkOverlap: 150,
      separators: ['\n\n', '\n', ' ', ''],
    })

    const splitDocs = await splitter.splitDocuments(textDocs)
    await this.provisionChunkRepo.save(splitDocs)
  }

  async query(question: string) {
    BadRequest.assert(question, '질문이 비어있으면 안됩니다.')
  }
}
