import { bundledStructureSource } from "@/architecture/adapter/outbound/bundledStructureSource";
import { createLoadExplorer } from "@/architecture/application/loadExplorer";

export const loadExplorer = createLoadExplorer(bundledStructureSource);
