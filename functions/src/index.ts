import {getApps, initializeApp} from "firebase-admin/app";
import {getFirestore} from "firebase-admin/firestore";
import {setGlobalOptions} from "firebase-functions/v2";
import * as logger from "firebase-functions/logger";
import {onSchedule} from "firebase-functions/v2/scheduler";
import {
  createFirestoreScheduledMessageStore,
  processDueScheduledMessages,
} from "./scheduled-message-processor";

setGlobalOptions({maxInstances: 10, region: "southamerica-east1"});

function ensureAdminApp() {
  if (getApps().length === 0) {
    initializeApp();
  }
}

export const processScheduledMessages = onSchedule(
  {
    schedule: "every 1 minutes",
    timeZone: "America/Sao_Paulo",
  },
  async () => {
    ensureAdminApp();

    logger.info("Starting scheduled message processing");

    const result = await processDueScheduledMessages(
      createFirestoreScheduledMessageStore(getFirestore()),
      new Date(),
    );

    logger.info("Finished scheduled message processing", result);
  },
);
