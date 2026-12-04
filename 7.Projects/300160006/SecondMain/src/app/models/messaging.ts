export interface MessageContent {
  text?: string;
  photo?: string;
}

export interface Message extends MessageContent {
  id: number;
  outgoing: boolean;
  sentAt: number;
}

export interface Conversation {
  id: string;
  recipient: { name: string; photo: string };
  article: { id: number; name: string; price: number; exchange: boolean };
  messages: Message[];
  unread: number;
  blockedByMe: boolean;
  canSend: boolean;
  reported: boolean;
}

// Le futur adaptateur REST utilisera la session et une URL de photo autorisée.
export interface MessagingBackend {
  list(): Promise<Conversation[]>;
  get(id: string): Promise<Conversation>;
  start(articleId: number): Promise<Conversation>;
  read(id: string, through: number): Promise<void>;
  send(id: string, content: MessageContent): Promise<void>;
  block(id: string, blocked: boolean): Promise<void>;
  report(id: string, reason: string): Promise<void>;
}
