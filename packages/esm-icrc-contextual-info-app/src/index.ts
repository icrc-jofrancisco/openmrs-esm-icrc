import { getAsyncLifecycle, getGlobalStore } from '@openmrs/esm-framework';

const moduleName = '@icrc/esm-icrc-contextual-info-app';

const options = {
  featureName: 'ICRC contextual information',
  moduleName,
};

export const importTranslation = require.context('../translations', false, /\.json$/, 'lazy');

/**
 * Stops duplicate form submissions (for example, several fast clicks on "Complete" in fast data entry).
 * The form-entry app records each form's status in the 'ampath-form-state' store. If a submit
 * event arrives while that form is already saving or saved, drop it before form-entry handles it.
 */
function preventDuplicateFormSubmits() {
  const formStateStore = getGlobalStore<Record<string, string>>('ampath-form-state', {});

  window.addEventListener(
    'ampath-form-action',
    (event: CustomEvent) => {
      const { action, formUuid } = event.detail ?? {};
      if (action !== 'onSubmit' || !formUuid) {
        return;
      }

      const state = formStateStore.getState()?.[formUuid];
      if (state === 'submitting' || state === 'submitted') {
        event.stopImmediatePropagation();
        console.warn(`[icrc] Ignored duplicate submit for form ${formUuid} (state: ${state})`);
      }
    },
    { capture: true },
  );
}

export function startupApp() {
  preventDuplicateFormSubmits();
}

export const workflowMessage = getAsyncLifecycle(() => import('./workflow-message.component'), options);
