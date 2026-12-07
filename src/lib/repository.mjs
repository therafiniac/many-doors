const setting = process.env.GITHUB_REPOSITORY ?? '';

export const repository = /^[\w.-]+\/[\w.-]+$/.test(setting) ? setting : '';
