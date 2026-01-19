export class DreamResponseDto {
  id: string;
  title: string;
  content: string;
  tags: string[] | null;
  createdAt: Date;
  updatedAt: Date;
}
