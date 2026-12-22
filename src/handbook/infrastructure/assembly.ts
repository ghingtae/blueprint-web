import { bundledPageSource } from "@/handbook/adapter/outbound/bundledPageSource";
import { createHandbook } from "@/handbook/application/handbook";

export const handbook = createHandbook(bundledPageSource);
