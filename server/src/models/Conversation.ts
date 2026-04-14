// Conversation model: chat sessions with message-level metadata.
import { Schema, model, Document, Types } from 'mongoose';

export interface IMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  pedagogyStyle?: string;
  topicsCovered?: string[];
  wasHelpful?: boolean;
  containedMistake?: boolean;
  mistakeType?: string;
}

export interface IMistakeRecord {
  topic: string;
  pattern: string;
  corrected: boolean;
}

export interface IConversation extends Document {
  userId: Types.ObjectId;
  subject: string;
  topic?: string;
  messages: IMessage[];
  summary?: string;
  topicsDiscussed: string[];
  mistakesIdentified: IMistakeRecord[];
  breakthroughs: string[];
  startedAt: Date;
  endedAt?: Date;
  isActive: boolean;
}

const messageSchema = new Schema<IMessage>({
  role: { type: String, enum: ['user', 'assistant', 'system'], required: true },
  content: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  pedagogyStyle: String,
  topicsCovered: [String],
  wasHelpful: Boolean,
  containedMistake: Boolean,
  mistakeType: String,
});

const conversationSchema = new Schema<IConversation>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  subject: { type: String, required: true },
  topic: String,

  messages: [messageSchema],

  summary: String,
  topicsDiscussed: [String],
  mistakesIdentified: [{
    topic: String,
    pattern: String,
    corrected: Boolean,
  }],
  breakthroughs: [String],

  startedAt: { type: Date, default: Date.now },
  endedAt: Date,
  isActive: { type: Boolean, default: true },
});

export default model<IConversation>('Conversation', conversationSchema);
