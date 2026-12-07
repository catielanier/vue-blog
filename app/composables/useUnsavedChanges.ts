import type { Ref } from "vue";

export function useUnsavedChanges(
  dirty: Readonly<Ref<boolean>>,
  enabled: Readonly<Ref<boolean>>,
  saving: Readonly<Ref<boolean>>,
) {
  function shouldLeave(): boolean {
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
  }

  function handleBeforeUnload(event: BeforeUnloadEvent): void {
    if (!enabled.value) {
      return;
    }

    if (dirty.value || saving.value) {
      event.preventDefault();
      event.returnValue = "";
    }
  }

  onBeforeRouteLeave(() => shouldLeave());

  onBeforeRouteUpdate((to, from) => {
    if (to.path === from.path) {
      return true;
    }

    return shouldLeave();
  });

  onMounted(() => {
    window.addEventListener("beforeunload", handleBeforeUnload);
  });

  onBeforeUnmount(() => {
    window.removeEventListener("beforeunload", handleBeforeUnload);
  });
}
