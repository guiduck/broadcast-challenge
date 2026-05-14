export type Contact = {
  id: string;
  clientId: string;
  connectionId: string;
  name: string;
  phone: string;
  createdAt: Date | null;
  updatedAt: Date | null;
};

export type ContactInput = {
  name: string;
  phone: string;
};

export type ContactFormValues = ContactInput;

export type ContactMutationState =
  | { type: "create" | "update" | "delete"; contactId?: string }
  | null;
