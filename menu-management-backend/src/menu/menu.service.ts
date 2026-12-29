import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateMenuDto } from './dto/create-menu.dto';
import { UpdateMenuDto } from './dto/update-menu.dto';

type MenuNode = {
  id: string;
  name: string;
  depth: number;
  children: MenuNode[];
};

@Injectable()
export class MenuService {
  constructor(private prisma: PrismaService) {}

  create(CreateMenuDto: CreateMenuDto) {
    return this.prisma.menu.create({ data: CreateMenuDto });
  }

  getRootMenus() {
    return this.prisma.menu.findMany({
      where: { parentId: null },
      orderBy: { order: 'asc' },
    });
  }

  async findAll() {
    try {
      const flatMenus = await this.prisma.menu.findMany({
        orderBy: { order: 'asc' },
      });

      const nodes = new Map<string, MenuNode>();
      const roots: MenuNode[] = [];
      for (const { id, name, depth } of flatMenus) {
        nodes.set(id, { id, name, depth, children: [] });
      }

      // Children can sort before their parents. Attach them in query order.
      for (const { id, parentId } of flatMenus) {
        const node = nodes.get(id)!;
        if (parentId === null) {
          roots.push(node);
        } else {
          nodes.get(parentId)?.children.push(node);
        }
      }
      return roots;
    } catch (error) {
      console.error('Error retrieving menu hierarchy:', error);
      throw new Error(`Failed to retrieve menu hierarchy: ${error.message}`);
    }
  }

  findOne(id: string) {
    return this.prisma.menu.findUnique({ where: { id } });
  }

  update(id: string, UpdateMenuDto: UpdateMenuDto) {
    return this.prisma.menu.update({
      where: { id },
      data: UpdateMenuDto,
    });
  }

  remove(id: string) {
    return this.prisma.menu.delete({ where: { id } });
  }
}
