const rules = new Intl.PluralRules('ro');

/** Romanian counts: "1 minut", "5 minute", "20 de minute". */
const countOf = (count: number, one: string, many: string): string => {
  const rule = rules.select(count);
  if (rule === 'one') return `${count} ${one}`;
  return rule === 'few' ? `${count} ${many}` : `${count} de ${many}`;
};

export default countOf;
