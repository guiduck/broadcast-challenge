export type Connection = {
  id: string;
  clientId: string;
  name: string;
  createdAt: Date | null;
  updatedAt: Date | null;
};

export type ConnectionInput = {
  name: string;
};

export type ConnectionFormValues = ConnectionInput;

export type ConnectionMutationState = {
  type: "create" | "update" | "delete";
  connectionId?: string;
} | null;
