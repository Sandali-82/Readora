import ReactTestRenderer from 'react-test-renderer';
import { useDebouncedValue } from '@/features/books/hooks/useDebouncedValue';

jest.useFakeTimers();

let latest: string | undefined;
const seen: string[] = [];

function Probe({ value }: { value: string }) {
  latest = useDebouncedValue(value, 400);
  seen.push(latest);
  return null;
}

async function renderProbe(value: string) {
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(<Probe value={value} />);
  });
  return renderer;
}

async function changeValue(
  renderer: ReactTestRenderer.ReactTestRenderer,
  value: string,
) {
  await ReactTestRenderer.act(async () => {
    renderer.update(<Probe value={value} />);
  });
}

async function advance(ms: number) {
  await ReactTestRenderer.act(async () => {
    jest.advanceTimersByTime(ms);
  });
}

beforeEach(() => {
  latest = undefined;
  seen.length = 0;
});

describe('useDebouncedValue', () => {
  it('returns the first value at once', async () => {
    await renderProbe('a');

    expect(latest).toBe('a');
  });

  it('keeps the old value until the delay has passed', async () => {
    const renderer = await renderProbe('a');

    await changeValue(renderer, 'ab');
    await advance(399);
    expect(latest).toBe('a');

    await advance(1);
    expect(latest).toBe('ab');
  });

  it('skips the values in between when the value changes quickly', async () => {
    const renderer = await renderProbe('a');

    await changeValue(renderer, 'b');
    await advance(200);
    await changeValue(renderer, 'c');
    await advance(399);
    expect(latest).toBe('a');

    await advance(1);
    expect(latest).toBe('c');
    expect(seen).not.toContain('b');
  });
});