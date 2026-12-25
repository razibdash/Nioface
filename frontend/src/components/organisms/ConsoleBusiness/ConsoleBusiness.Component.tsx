import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Card from '@/components/atoms/Card'
import DonutChart from '@/components/molecules/DonutChart'
import DayBars from '@/components/molecules/DayBars'
import FilterTabs from '@/components/molecules/FilterTabs'
import GoalTrack from '@/components/molecules/GoalTrack'
import { PRICES, SCENARIOS, STAGES, type Scenario } from '@/config/businessModel'
import { useGetStatsQuery } from '@/store/consoleApi'
import { formatNumber } from '@/utils/formatNumber'

export default function ConsoleBusiness() {
  const { t, i18n } = useTranslation()
  const { data, isLoading } = useGetStatsQuery()
  const [scenario, setScenario] = useState<Scenario>('middle')
  const plan = SCENARIOS[scenario]
  const number = (value: number) => formatNumber(value, i18n.language)
  const money = (value: number) => `${value < 0 ? '−' : ''}৳${number(Math.abs(value))}`

  // Null means there is nothing to measure yet, and the note says why.
  const goals = [
    { key: 'campuses', target: plan.campuses, value: data ? data.campuses.filter((c) => c.students > 0).length : null },
    { key: 'users', target: plan.users, value: data?.totals.users ?? null, note: t('console.goalNote.users') },
    { key: 'challenges', target: plan.challenges, value: null, note: t('console.goalNote.notLaunched') },
    { key: 'pages', target: plan.pages, value: null, note: t('console.goalNote.notLaunched') },
    { key: 'premium', target: plan.premium, value: null, note: t('console.goalNote.notLaunched') },
  ] as const

  const income = plan.income.challenges + plan.income.pages + plan.income.premium
  const flows = [
    ['income', income],
    ['cost', plan.cost],
    ['salary', plan.salary],
  ] as const

  // Until the numbers arrive, an empty track would read as zero.
  if (isLoading) return <p role="status">{t('loading')}</p>

  return (
    <div className="flex flex-col gap-card">
      <FilterTabs
        label={t('console.scenario')}
        options={(Object.keys(SCENARIOS) as Scenario[]).map((value) => ({ value, label: t(`console.scenarios.${value}`) }))}
        value={scenario}
        onChange={(value) => setScenario(value as Scenario)}
      />
      <Card>
        <h2 className="font-bold">{t('console.goals')}</h2>
        <div className="flex flex-col gap-card">
          {goals.map((goal) => (
            <GoalTrack
              key={goal.key}
              label={t(`console.goal.${goal.key}`)}
              value={goal.value}
              target={goal.target}
              note={'note' in goal ? goal.note : undefined}
              text={
                goal.value === null
                  ? t('console.target', { target: number(goal.target) })
                  : t('console.of', { value: number(goal.value), target: number(goal.target) })
              }
            />
          ))}
        </div>
      </Card>
      <div className="grid gap-card xl:grid-cols-2">
        <DonutChart
          title={t('console.incomeMix')}
          parts={(['challenges', 'pages', 'premium'] as const).map((key) => ({
            name: t(`console.income.${key}`),
            value: plan.income[key],
            text: money(plan.income[key]),
          }))}
        />
        <Card>
          <h2 className="font-bold">{t('console.moneyPlan')}</h2>
          <DayBars label={t('console.moneyPlan')} rows={flows.map(([key, value]) => ({ name: t(`console.flow.${key}`), value, text: money(value) }))} />
          <p className="text-sm text-text-muted">{t('console.result', { value: money(income - plan.cost - plan.salary) })}</p>
        </Card>
        <Card>
          <h2 className="font-bold">{t('console.prices')}</h2>
          <ul className="flex flex-col gap-element">
            {PRICES.map(([key, price]) => (
              <li key={key} className="flex justify-between gap-element border-b border-muted">
                <span>{t(`console.price.${key}`)}</span>
                <b>{money(price)}</b>
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <h2 className="font-bold">{t('console.plan')}</h2>
          <ol className="flex flex-col gap-element">
            {STAGES.map(([key, state]) => (
              <li key={key} className="flex justify-between gap-element border-b border-muted">
                <span>{t(`console.stage.${key}`)}</span>
                <span className={state === 'later' ? 'text-text-muted' : state === 'now' ? 'text-primary' : 'text-success'}>
                  {t(`console.state.${state}`)}
                </span>
              </li>
            ))}
          </ol>
        </Card>
      </div>
      <p className="text-sm text-text-muted">{t('console.estimate')}</p>
    </div>
  )
}
