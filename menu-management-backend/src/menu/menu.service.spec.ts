import { PrismaService } from '../prisma/prisma.service';
import { MenuService } from './menu.service';

describe('MenuService.findAll', () => {
  const findMany = jest.fn();
  const service = new MenuService({ menu: { findMany } } as unknown as PrismaService);

  it('attaches children listed before their parent in query order', async () => {
    findMany.mockResolvedValueOnce([
      { id: 'b', parentId: 'p', name: 'B', depth: 1 },
      { id: 'a', parentId: 'p', name: 'A', depth: 1 },
      { id: 'p', parentId: null, name: 'Root', depth: 0 },
    ]);
    const roots = await service.findAll();
    expect(findMany).toHaveBeenCalledWith({ orderBy: { order: 'asc' } });
    expect(roots.map((node) => node.id)).toEqual(['p']);
    expect(roots[0].children.map((node) => node.id)).toEqual(['b', 'a']);
  });

  it('handles a deep hierarchy without recursive stack growth', async () => {
    const count = 10000;
    findMany.mockResolvedValueOnce(
      Array.from({ length: count }, (_, i) => ({
        id: String(i),
        parentId: i === 0 ? null : String(i - 1),
        name: String(i),
        depth: i,
      })),
    );
    let level = await service.findAll();
    let seen = 0;
    while (level.length && seen < count) {
      seen++;
      level = level[0].children;
    }
    expect(seen).toBe(count);
    expect(level).toEqual([]);
  });
});
