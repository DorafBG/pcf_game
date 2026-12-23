export class AppError extends Error {
  constructor(
    public readonly status: number,
    public readonly title: string,
    public readonly detail: string,
    public readonly type: string = 'about:blank'
  ) {
    super(detail);
    this.name = 'AppError';
  }
}