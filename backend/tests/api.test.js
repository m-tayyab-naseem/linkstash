import { jest } from "@jest/globals";
import request from "supertest";

const mockGetUser = jest.fn();
const mockFrom = jest.fn();

jest.unstable_mockModule("@supabase/supabase-js", () => ({
  createClient: () => ({
    auth: { getUser: mockGetUser },
    from: mockFrom,
  }),
}));

const { default: app } = await import("../app.js");

// Mimics the supabase-js query builder: chainable, and awaitable at any point.
function makeQueryBuilder(result) {
  const builder = {
    select: jest.fn(() => builder),
    insert: jest.fn(() => builder),
    order: jest.fn(() => Promise.resolve(result)),
    single: jest.fn(() => Promise.resolve(result)),
    eq: jest.fn(() => Promise.resolve(result)),
    then: (resolve) => resolve(result),
  };
  return builder;
}

beforeEach(() => {
  mockGetUser.mockReset();
  mockFrom.mockReset();
});

describe("GET /health", () => {
  it("returns 200 with status ok", async () => {
    mockFrom.mockReturnValue(makeQueryBuilder({ error: null }));

    const res = await request(app).get("/health");

    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
  });
});

describe("POST /api/bookmarks", () => {
  it("returns 401 without an auth token", async () => {
    const res = await request(app)
      .post("/api/bookmarks")
      .send({ title: "Example", url: "https://example.com" });

    expect(res.status).toBe(401);
  });

  it("creates a bookmark with a valid auth token", async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: "user-1" } }, error: null });
    mockFrom.mockReturnValue(
      makeQueryBuilder({
        data: { id: 1, title: "Example", url: "https://example.com", user_id: "user-1" },
        error: null,
      })
    );

    const res = await request(app)
      .post("/api/bookmarks")
      .set("Authorization", "Bearer valid-token")
      .send({ title: "Example", url: "https://example.com" });

    expect(res.status).toBe(201);
    expect(res.body.title).toBe("Example");
  });

  it("returns 400 for invalid input", async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: "user-1" } }, error: null });

    const res = await request(app)
      .post("/api/bookmarks")
      .set("Authorization", "Bearer valid-token")
      .send({ note: "missing title and url" });

    expect(res.status).toBe(400);
  });
});

describe("GET /api/bookmarks", () => {
  it("returns the user's bookmarks", async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: "user-1" } }, error: null });
    mockFrom.mockReturnValue(
      makeQueryBuilder({
        data: [{ id: 1, title: "Example", url: "https://example.com", user_id: "user-1" }],
        error: null,
      })
    );

    const res = await request(app)
      .get("/api/bookmarks")
      .set("Authorization", "Bearer valid-token");

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body[0].title).toBe("Example");
  });
});
