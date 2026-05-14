export const messageStatuses = ["scheduled", "sent", "cancelled"] as const;

export type MessageStatus = (typeof messageStatuses)[number];

export type MessageStatusFilter = MessageStatus | "all";

export type Message = {
  id: string;
  clientId: string;
  connectionId: string;
  contactIds: string[];
  text: string;
  status: MessageStatus;
  scheduledAt: Date | null;
  sentAt: Date | null;
  createdAt: Date | null;
  updatedAt: Date | null;
};

export type MessageDeliveryMode = "send-now" | "schedule";

export type MessageInput = {
  connectionId: string;
  contactIds: string[];
  text: string;
  deliveryMode: MessageDeliveryMode;
  scheduledAt: Date | null;
};

export type MessageFormValues = {
  connectionId: string;
  contactIds: string[];
  text: string;
  deliveryMode: MessageDeliveryMode;
  scheduledAt: string;
};

export type MessageMutationState =
  | {
      type: "create-scheduled" | "create-sent" | "update" | "cancel" | "delete";
      messageId?: string;
    }
  | null;
