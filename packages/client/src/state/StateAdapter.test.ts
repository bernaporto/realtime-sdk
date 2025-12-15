import { describe, expect, it } from "vitest";
import { getByPath, InMemoryStateAdapter, setByPath } from "./StateAdapter";
import { ConflictResolution, StateManager } from "./StateManager";

describe("InMemoryStateAdapter", () => {
	it("stores and retrieves state", () => {
		const adapter = new InMemoryStateAdapter<{ count: number }>();

		expect(adapter.get()).toBeUndefined();

		adapter.set({ count: 1 });
		expect(adapter.get()).toEqual({ count: 1 });
	});

	it("notifies subscribers on state change", () => {
		const adapter = new InMemoryStateAdapter<{ value: string }>();
		let notified = false;

		adapter.subscribe(() => {
			notified = true;
		});

		adapter.set({ value: "test" });
		expect(notified).toBe(true);
	});

	it("unsubscribes correctly", () => {
		const adapter = new InMemoryStateAdapter<number>();
		let count = 0;

		const unsubscribe = adapter.subscribe(() => {
			count++;
		});

		adapter.set(1);
		expect(count).toBe(1);

		unsubscribe();
		adapter.set(2);
		expect(count).toBe(1);
	});
});

describe("getByPath", () => {
	it("gets nested values", () => {
		const obj = { a: { b: { c: 42 } } };

		expect(getByPath(obj, "a.b.c")).toBe(42);
		expect(getByPath(obj, "a.b")).toEqual({ c: 42 });
		expect(getByPath(obj, "a.x")).toBeUndefined();
	});

	it("returns the object for empty path", () => {
		const obj = { value: 1 };
		expect(getByPath(obj, "")).toEqual({ value: 1 });
	});
});

describe("setByPath", () => {
	it("sets nested values immutably", () => {
		const obj = { a: { b: { c: 1 } } };
		const result = setByPath(obj, "a.b.c", 42);

		expect(result.a.b.c).toBe(42);
		expect(obj.a.b.c).toBe(1); // Original unchanged
	});

	it("creates nested structure", () => {
		const obj = { a: {} };
		const result = setByPath(obj, "a.b.c", "value");

		expect(result).toEqual({ a: { b: { c: "value" } } });
	});
});

describe("StateManager", () => {
	it("manages state with path access", () => {
		const manager = new StateManager<{ user: { name: string; age: number } }>({
			adapter: new InMemoryStateAdapter(),
		});

		manager.set({ user: { name: "John", age: 30 } });

		expect(manager.getPath("user.name")).toBe("John");
		expect(manager.getPath("user.age")).toBe(30);
	});

	it("updates state by path", () => {
		const manager = new StateManager<{ count: number }>({
			adapter: new InMemoryStateAdapter(),
		});

		manager.set({ count: 0 });
		manager.setPath("count", 5);

		expect(manager.get()).toEqual({ count: 5 });
	});

	it("notifies path subscribers", () => {
		const manager = new StateManager<{ user: { name: string } }>({
			adapter: new InMemoryStateAdapter(),
		});

		let received: unknown;
		manager.subscribePath("user.name", (value) => {
			received = value;
		});

		manager.set({ user: { name: "Jane" } });
		expect(received).toBe("Jane");
	});

	it("applies conflict resolution", () => {
		const manager = new StateManager<{ a?: number; b: number; c?: number }>({
			adapter: new InMemoryStateAdapter(),
			conflictResolver: ConflictResolution.ShallowMerge,
		});

		manager.set({ a: 1, b: 2 });
		manager.applyRemote({ b: 3, c: 4 });

		expect(manager.get()).toEqual({ a: 1, b: 3, c: 4 });
	});
});
