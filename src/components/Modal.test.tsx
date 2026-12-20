import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { Modal } from './Modal';
it('opens a named dialog, locks scroll and routes Escape to dismissal', () => {
  HTMLDialogElement.prototype.showModal = vi.fn();
  HTMLDialogElement.prototype.close = vi.fn();
  const close = vi.fn(),
    view = render(
      <Modal title="Gestionar cita" onClose={close}>
        <p>Demo</p>
      </Modal>,
    );
  expect(HTMLDialogElement.prototype.showModal).toHaveBeenCalled();
  expect(document.body.style.overflow).toBe('hidden');
  fireEvent(
    screen.getByRole('dialog', { hidden: true }),
    new Event('cancel', { bubbles: true, cancelable: true }),
  );
  expect(close).toHaveBeenCalled();
  view.unmount();
  expect(document.body.style.overflow).toBe('');
});
