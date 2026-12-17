import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, fireEvent } from "@testing-library/react";
import { useKeyboardShortcut } from "@/hooks/use-keyboard-shortcut";

afterEach(() => {
  cleanup();
});

function ShortcutHarness({
  shortcutKey,
  ctrlOrMeta = false,
  onTrigger,
}: {
  shortcutKey: string;
  ctrlOrMeta?: boolean;
  onTrigger: () => void;
}) {
  useKeyboardShortcut({
    key: shortcutKey,
    ctrlOrMeta,
    onTrigger,
  });

  return (
    <div>
      <input data-testid="text-input" />
      <textarea data-testid="text-area" />
    </div>
  );
}

describe("useKeyboardShortcut", () => {
  it("triggers single-key shortcut on non-editable targets", () => {
    const onTrigger = vi.fn();
    render(<ShortcutHarness shortcutKey="g" onTrigger={onTrigger} />);

    fireEvent.keyDown(window, { key: "g" });
    expect(onTrigger).toHaveBeenCalledTimes(1);
  });

  it("does NOT trigger single-key shortcut when typing in input or textarea", () => {
    const onTrigger = vi.fn();
    const { getByTestId } = render(
      <ShortcutHarness shortcutKey="g" onTrigger={onTrigger} />
    );

    fireEvent.keyDown(getByTestId("text-input"), { key: "g", bubbles: true });
    fireEvent.keyDown(getByTestId("text-area"), { key: "g", bubbles: true });
    expect(onTrigger).not.toHaveBeenCalled();
  });

  it("triggers Ctrl+K when ctrlOrMeta is true", () => {
    const onTrigger = vi.fn();
    render(
      <ShortcutHarness shortcutKey="k" ctrlOrMeta={true} onTrigger={onTrigger} />
    );

    fireEvent.keyDown(window, { key: "k" });
    expect(onTrigger).not.toHaveBeenCalled();

    fireEvent.keyDown(window, { key: "k", ctrlKey: true });
    expect(onTrigger).toHaveBeenCalledTimes(1);
  });
});
