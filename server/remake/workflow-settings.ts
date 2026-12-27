import { readProduction } from '../../shared/adapt-production.ts';
import type { AdaptWorkflowResult } from '../../shared/remake-types.ts';
import type { ProjectStore } from '../projects/store.ts';

export async function workflowWithCanvasSettings(store: ProjectStore, workflow: AdaptWorkflowResult | null) {
  if (!workflow?.projectId || !workflow.canvasId) return workflow;
  // fail-open: return stored workflow metadata if the canvas file is unavailable.
  const canvas = await store.getCanvas(workflow.projectId, workflow.canvasId).catch(() => null);
  const saved = canvas && readProduction(canvas.nodes);
  if (!saved?.imageModel) return workflow;
  return {
    ...workflow, ...saved,
    // A model with no explicit provider must not inherit the previous provider.
    imageProviderId: saved.imageProviderId,
    videoModel: saved.videoModel || workflow.videoModel,
    audioModel: saved.audioModel || workflow.audioModel,
    audioSyncMode: saved.audioSyncMode ?? workflow.audioSyncMode,
    burnSubtitles: saved.burnSubtitles ?? workflow.burnSubtitles,
  };
}
