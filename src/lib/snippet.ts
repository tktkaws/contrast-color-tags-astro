/** ソースから指定した関数だけを、直前の JSDoc ごと取り出す（解説のコードを実装と一致させるため） */
export function pickFunctions(source: string, ...names: string[]) {
  const normalized = source.replaceAll('\r\n', '\n');
  return names
    .map((name) => {
      const match = normalized.match(
        new RegExp(`(?:^/\\*\\*[^\\n]*\\*/\\n)?^(?:export )?function ${name}\\([\\s\\S]*?^}`, 'm'),
      );
      if (!match) throw new Error(`関数 ${name} が見つかりません`);
      return match[0];
    })
    .join('\n\n');
}
