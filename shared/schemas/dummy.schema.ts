import * as z from "zod";
// TODO: Remove after backend is setup
// Cat Profile
export const dummyZodGoal = z.enum(["lose", "maintain", "gain"]);
export type dummyGoal = z.infer<typeof dummyZodGoal>;

export const dummy_catProfileCreationFormSchema = z.object({
	name: z.string().trim().min(1, { error: "Name is required" }),
	weight: z
		.number({ error: "Weight is required" })
		.min(0, { error: "Must be positive" }),
	ageMonths: z
		.number({ error: "Age is required" })
		.min(0, { error: "Must be positive" }),
	sex: z.enum(["male", "female"]),
	isNeutered: z.boolean(),
	goal: dummyZodGoal,
});

export type Dummy_CatProfileFormData = z.infer<
	typeof dummy_catProfileCreationFormSchema
>;
// ONLY FOR DUMMY DATA
// DB SCHEMA WILL USE DIFFERENT TYPE
export type DummyCatProfile = z.infer<
	typeof dummy_catProfileCreationFormSchema
> & {
	id: string;
	userId: string;
	created_at: Date;
	updated_at: Date;
};
