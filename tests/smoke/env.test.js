import { describe, it, expect } from 'vitest';

describe('test ortamı', () => {
  it('jsdom çalışıyor ve customElements var', () => {
    expect(typeof window).toBe('object');
    expect(typeof customElements).toBe('object');
    const host = document.createElement('div');
    document.body.appendChild(host);
    expect(document.body.contains(host)).toBe(true);
  });
});
