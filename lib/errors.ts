export class VagueNoteError extends Error {
  constructor(public photoId: string, public question: string) {
    super('Field note is too vague to generate content');
    this.name = 'VagueNoteError';
  }
}

export class GenerationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'GenerationError';
  }
}

export class UploadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UploadError';
  }
}
