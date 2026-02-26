import { useWizardStore, TOTAL_STEPS } from '@/stores/wizardStore'
import { WizardProgress } from './WizardProgress'
import { StepBasicInfo } from './StepBasicInfo'
import { StepRace } from './StepRace'
import { StepClass } from './StepClass'
import { StepBackground } from './StepBackground'
import { StepAbilityScores } from './StepAbilityScores'
import { StepEquipment } from './StepEquipment'
import { StepSpells } from './StepSpells'
import { StepReview } from './StepReview'

const STEP_LABELS = [
  'Basic Info', 'Race', 'Class', 'Background',
  'Ability Scores', 'Equipment', 'Spells', 'Review',
]

const STEP_COMPONENTS = [
  StepBasicInfo, StepRace, StepClass, StepBackground,
  StepAbilityScores, StepEquipment, StepSpells, StepReview,
]

export function CharacterWizard() {
  const step = useWizardStore((s) => s.step)
  const StepComponent = STEP_COMPONENTS[step - 1]

  return (
    <div className="mx-auto w-full max-w-xl px-4 py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-amber-400">New Character</h1>
        <p className="text-sm text-gray-500 mt-0.5">Build your adventurer step by step</p>
      </div>

      <WizardProgress current={step} total={TOTAL_STEPS} labels={STEP_LABELS} />

      <div className="rounded-xl border border-gray-700 bg-gray-900 p-5">
        <h2 className="mb-4 text-lg font-semibold text-gray-200">{STEP_LABELS[step - 1]}</h2>
        <StepComponent />
      </div>
    </div>
  )
}
