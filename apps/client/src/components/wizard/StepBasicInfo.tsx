import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useWizardStore } from '@/stores/wizardStore'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'

const ALIGNMENTS = [
  'Lawful Good', 'Neutral Good', 'Chaotic Good',
  'Lawful Neutral', 'True Neutral', 'Chaotic Neutral',
  'Lawful Evil', 'Neutral Evil', 'Chaotic Evil',
]

const Schema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  alignment: z.string().min(1, 'Select an alignment'),
})
type FormData = z.infer<typeof Schema>

export function StepBasicInfo() {
  const { data, update, nextStep } = useWizardStore()
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(Schema),
    defaultValues: { name: data.name, alignment: data.alignment },
  })

  const onSubmit = (values: FormData) => {
    update(values)
    nextStep()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      <Input label="Character Name" placeholder="Aldric Stonehaven" {...register('name')} error={errors.name?.message} />

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-gray-300">Alignment</label>
        <div className="grid grid-cols-3 gap-2">
          {ALIGNMENTS.map((a) => (
            <label key={a} className="flex cursor-pointer items-center justify-center rounded-md border border-gray-600 bg-gray-800 px-2 py-2 text-xs text-center has-[:checked]:border-amber-500 has-[:checked]:bg-amber-950 has-[:checked]:text-amber-300">
              <input type="radio" value={a} {...register('alignment')} className="sr-only" />
              {a}
            </label>
          ))}
        </div>
        {errors.alignment && <p className="text-xs text-red-400">{errors.alignment.message}</p>}
      </div>

      <div className="flex justify-end pt-2">
        <Button type="submit">Next →</Button>
      </div>
    </form>
  )
}
