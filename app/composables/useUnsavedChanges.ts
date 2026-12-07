import type { Ref } from "vue";

export function useUnsavedChanges(
  dirty: Readonly<Ref<boolean>>,
  enabled: Readonly<Ref<boolean>>,
  saving: Readonly<Ref<boolean>>,
) {
  function handleBeforeUnload(event: BeforeUnloadEvent): void {
    if (!enabled.value) {
      return;
    }

    if (dirty.value || saving.value) {
      event.preventDefault();
      event.returnValue = "";
    }
  }

  onBeforeRouteLeave(() => {
    if (!enabled.value) {
      return true;
    }

    if (saving.value) {
      return false;
    }

    if (!dirty.value) {
      return true;
    }

    return window.confirm(
      "You have unsaved article changes. Leave the editor?",
    );
  });

  onMounted(() => {
    window.addEventListener("beforeunload", handleBeforeUnload);
  });

  onBeforeUnmount(() => {
    window.removeEventListener("beforeunload", handleBeforeUnload);
  });
}
