import { describe, it, expect, vi, beforeEach } from "vitest";

const { getSessionMock, headersMock, findUniqueMock } = vi.hoisted(() => ({
  getSessionMock: vi.fn(),
  headersMock: vi.fn(),
  findUniqueMock: vi.fn(),
}));

vi.mock("next/headers", () => ({
  headers: headersMock,
}));

vi.mock("@/lib/auth", () => ({
  auth: {
    api: {
      getSession: getSessionMock,
    },
  },
}));

vi.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: findUniqueMock,
    },
  },
}));

import { getCurrentUser } from "@/lib/user";

describe("getCurrentUser - prevenção de IDOR", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    headersMock.mockResolvedValue(new Headers({ cookie: "session=abc" }));
  });

  it("retorna null sem consultar o banco quando não há sessão", async () => {
    getSessionMock.mockResolvedValue(null);

    const result = await getCurrentUser();

    expect(result).toBeNull();
    expect(findUniqueMock).not.toHaveBeenCalled();
  });

  it("retorna null sem consultar o banco quando a sessão não tem user.id", async () => {
    getSessionMock.mockResolvedValue({ user: {} });

    const result = await getCurrentUser();

    expect(result).toBeNull();
    expect(findUniqueMock).not.toHaveBeenCalled();
  });

  it("busca apenas o usuário da sessão com campos não sensíveis", async () => {
    const mockHeaders = new Headers({ cookie: "session=valid" });
    headersMock.mockResolvedValue(mockHeaders);
    getSessionMock.mockResolvedValue({ user: { id: "user-123" } });
    findUniqueMock.mockResolvedValue({
      id: "user-123",
      name: "Welder",
      email: "welder@example.com",
      image: null,
    });

    const result = await getCurrentUser();

    expect(getSessionMock).toHaveBeenCalledWith({ headers: mockHeaders });
    expect(findUniqueMock).toHaveBeenCalledWith({
      where: { id: "user-123" },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
      },
    });
    expect(result).toEqual({
      id: "user-123",
      name: "Welder",
      email: "welder@example.com",
      image: null,
    });
  });

  it("ignora qualquer argumento arbitrário enviado em runtime", async () => {
    getSessionMock.mockResolvedValue({ user: { id: "user-123" } });
    findUniqueMock.mockResolvedValue({
      id: "user-123",
      name: "Welder",
      email: "welder@example.com",
      image: null,
    });

    await (getCurrentUser as unknown as (arg: { id: string }) => Promise<unknown>)({
      id: "victim-999",
    });

    expect(findUniqueMock).toHaveBeenCalledWith({
      where: { id: "user-123" },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
      },
    });
  });
});
