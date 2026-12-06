import "@codeui/styles/theme.css";
import "@codeui/styles/date-picker.css";
import * as styles from "@codeui/styles/date-picker";
import * as calendarStyles from "@codeui/styles/calendar";
import * as K from "@kobalte/core/date-picker";
import type { PolymorphicProps } from "@kobalte/core/polymorphic";
import { createContext, Repeat, Show, useContext, omit } from "solid-js";
import type { JSX, ValidComponent } from "@solidjs/web";
import type {
	BaseFieldProps,
	FieldContent,
} from "../../components/Field/createBaseFieldProps";
import { baseFieldVariants } from "../../components/Field/Field.css";
import { errorMessage } from "../../components/Field/FieldError/FieldError.css";
import { label as labelClass } from "../../components/Field/FieldLabel/FieldLabel.css";
import { description as descriptionClass } from "../../components/Field/FieldMessage/FieldMessage.css";
import { SvgIcon, type SvgIconProps } from "../../icons/SvgIcon";
import * as Popover from "../../parts/popover";
import { mergeClasses } from "../../utils/css";
import { createPopMotion, PopMotionContext } from "../../utils/pop-motion";
import { Calendar, type CalendarClasses } from "../Calendar/Calendar";

type Appearance = NonNullable<BaseFieldProps>;
export type DatePickerSize = NonNullable<Appearance["size"]>;
export type DatePickerVariant = NonNullable<Appearance["variant"]>;
export type DatePickerPart =
	| "root"
	| "label"
	| "trigger"
	| "value"
	| "icon"
	| "content"
	| "description"
	| "errorMessage";
export type DatePickerClasses = Partial<Record<DatePickerPart, string>> & {
	calendar?: CalendarClasses;
};

const AppearanceContext = createContext<{
	size: () => DatePickerSize;
	variant: () => DatePickerVariant;
	selectionMode: () => K.DatePickerRootProps["selectionMode"];
}>({ size: () => "sm", variant: () => "filled", selectionMode: () => "single" });

export type DatePickerRootProps<T extends ValidComponent = "div"> = PolymorphicProps<
	T,
	K.DatePickerRootProps<T>
> &
	Appearance & { class?: string };
/** Kobalte's date picker with Pop motion on its popover and a default `gutter` of 6. */
function Root<T extends ValidComponent = "div">(props: DatePickerRootProps<T>) {
	const local = props as DatePickerRootProps<"div">;
	const others = omit(
		local,
		"class",
		"size",
		"variant",
		"open",
		"defaultOpen",
		"forceMount",
		"onOpenChange",
	);
	// Changing forceMount resets an uncontrolled Kobalte date picker.
	const motion = createPopMotion(local);
	return (
		<AppearanceContext
			value={{
				size: () => local.size ?? "sm",
				variant: () => local.variant ?? "filled",
				selectionMode: () => local.selectionMode,
			}}
		>
			<PopMotionContext value={motion.setTarget}>
				<K.Root
					gutter={6}
					{...(others as K.DatePickerRootProps)}
					open={motion.open()}
					forceMount={motion.forceMount()}
					onOpenChange={motion.onOpenChange}
					data-cui="date-picker"
					data-field-size={local.size ?? "sm"}
					class={mergeClasses(styles.root, local.class)}
				/>
			</PopMotionContext>
		</AppearanceContext>
	);
}

export type DatePickerLabelProps<T extends ValidComponent = "label"> = PolymorphicProps<
	T,
	K.DatePickerLabelProps<T>
>;
function Label<T extends ValidComponent = "label">(props: DatePickerLabelProps<T>) {
	return (
		<K.Label<T>
			{...props}
			data-cui="date-picker-label"
			class={mergeClasses(labelClass, props.class)}
		/>
	);
}

function CalendarIcon(props: SvgIconProps) {
	return (
		<SvgIcon
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
			aria-hidden="true"
			{...props}
		>
			<rect x="3" y="4" width="18" height="18" rx="2" />
			<path d="M16 2v4M8 2v4M3 10h18" />
		</SvgIcon>
	);
}

function Icon(props: SvgIconProps) {
	return (
		<CalendarIcon
			{...props}
			data-cui="date-picker-icon"
			class={mergeClasses(styles.icon, props.class)}
		/>
	);
}

export type DatePickerValueProps<T extends ValidComponent = "span"> = PolymorphicProps<
	T,
	K.DatePickerValueProps<T>
>;
/** The formatted selection. Its children show while nothing is selected. */
function Value<T extends ValidComponent = "span">(props: DatePickerValueProps<T>) {
	return (
		<K.Value<T>
			{...props}
			data-cui="date-picker-value"
			class={mergeClasses(styles.value, props.class)}
		/>
	);
}

export type DatePickerTriggerProps<T extends ValidComponent = "button"> =
	PolymorphicProps<T, K.DatePickerTriggerProps> &
		Appearance & { class?: string; children?: JSX.Element };
/** The field-shaped button that opens the calendar. Without children it shows the value and a calendar icon. */
function Trigger<T extends ValidComponent = "button">(props: DatePickerTriggerProps<T>) {
	const local = props as DatePickerTriggerProps<"button">;
	const appearance = useContext(AppearanceContext);
	const others = omit(local, "class", "size", "variant", "children");
	return (
		<K.Trigger
			{...(others as K.DatePickerTriggerProps)}
			data-cui="date-picker-trigger"
			data-size={local.size ?? appearance.size()}
			data-variant={local.variant ?? appearance.variant()}
			class={mergeClasses(baseFieldVariants(), styles.trigger, local.class)}
		>
			{local.children ?? (
				<>
					<Value />
					<Icon />
				</>
			)}
		</K.Trigger>
	);
}

export type DatePickerPortalProps = K.DatePickerPortalProps;
const Portal = Popover.Portal;

export type DatePickerContentProps<T extends ValidComponent = "div"> =
	Popover.ContentProps<T>;
/** The kit popover surface, anchored to the trigger. */
function Content<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, DatePickerContentProps<T>>,
) {
	const local = props as PolymorphicProps<"div", DatePickerContentProps>;
	const others = omit(local, "ref", "class", "onOpenAutoFocus");
	let content: HTMLElement | undefined;
	return (
		<Popover.Content
			{...others}
			ref={[local.ref, (element: HTMLElement) => (content = element)]}
			// The popover focuses its first button by default. Focus the calendar's
			// tabbable day instead, so arrow keys work at once.
			onOpenAutoFocus={(event: Event) => {
				local.onOpenAutoFocus?.(event);
				if (event.defaultPrevented) return;
				const day = content?.querySelector<HTMLElement>('[role="grid"] [tabindex="0"]');
				if (!day) return;
				event.preventDefault();
				day.focus({ preventScroll: true });
			}}
			data-cui="date-picker-content"
			class={mergeClasses(styles.content, local.class)}
		/>
	);
}

export type DatePickerCalendarProps<T extends ValidComponent = "div"> = PolymorphicProps<
	T,
	K.DatePickerCalendarProps
> & { class?: string; children?: JSX.Element };
/** The calendar bound to the picker. Fill it with the `Calendar` parts. */
function DatePickerCalendar<T extends ValidComponent = "div">(
	props: DatePickerCalendarProps<T>,
) {
	const local = props as DatePickerCalendarProps<"div">;
	const picker = useContext(AppearanceContext);
	return (
		<K.Calendar
			{...local}
			data-cui="calendar"
			data-selection-mode={picker.selectionMode()}
			class={mergeClasses(calendarStyles.root, local.class)}
		/>
	);
}

export type DatePickerDescriptionProps<T extends ValidComponent = "div"> =
	PolymorphicProps<T, K.DatePickerDescriptionProps>;
function Description<T extends ValidComponent = "div">(
	props: DatePickerDescriptionProps<T>,
) {
	return (
		<K.Description<T>
			{...props}
			data-cui="date-picker-description"
			class={mergeClasses(descriptionClass, props.class)}
		/>
	);
}

export type DatePickerErrorMessageProps<T extends ValidComponent = "div"> =
	PolymorphicProps<T, K.DatePickerErrorMessageProps>;
function ErrorMessage<T extends ValidComponent = "div">(
	props: DatePickerErrorMessageProps<T>,
) {
	return (
		<K.ErrorMessage<T>
			{...props}
			data-cui="date-picker-error-message"
			class={mergeClasses(errorMessage, props.class)}
		/>
	);
}

export type DatePickerProps = K.DatePickerRootProps &
	Appearance &
	FieldContent & {
		/** Shown in the trigger while nothing is selected. */
		placeholder?: JSX.Element;
		weekDayFormat?: "narrow" | "short" | "long";
		class?: string;
		classes?: DatePickerClasses;
	};

function DatePickerComposite(props: DatePickerProps) {
	const others = omit(
		props,
		"label",
		"description",
		"errorMessage",
		"placeholder",
		"weekDayFormat",
		"class",
		"classes",
	);
	const months = () => Math.max(1, props.visibleDuration?.months ?? 1);
	const calendar = () => props.classes?.calendar;
	return (
		<Root
			{...(others as DatePickerRootProps)}
			class={mergeClasses(props.classes?.root, props.class)}
		>
			<Show when={props.label}>
				{label => <Label class={props.classes?.label}>{label()}</Label>}
			</Show>
			<Trigger class={props.classes?.trigger}>
				<Value class={props.classes?.value}>{props.placeholder}</Value>
				<Icon class={props.classes?.icon} />
			</Trigger>
			<Show when={props.description}>
				{description => (
					<Description class={props.classes?.description}>{description()}</Description>
				)}
			</Show>
			<Show when={props.errorMessage}>
				{message => (
					<ErrorMessage class={props.classes?.errorMessage}>
						{message() as JSX.Element}
					</ErrorMessage>
				)}
			</Show>
			<Portal>
				<Content class={props.classes?.content}>
					<DatePickerCalendar class={calendar()?.root}>
						<Calendar.Header class={calendar()?.header}>
							<Calendar.PrevTrigger class={calendar()?.prevTrigger} />
							<Calendar.Heading class={calendar()?.heading} />
							<Calendar.NextTrigger class={calendar()?.nextTrigger} />
						</Calendar.Header>
						<Calendar.Body class={calendar()?.body}>
							<Repeat count={months()}>
								{offset => (
									<Calendar.Month
										offset={offset}
										weekDayFormat={props.weekDayFormat}
										classes={calendar()}
									/>
								)}
							</Repeat>
						</Calendar.Body>
					</DatePickerCalendar>
				</Content>
			</Portal>
		</Root>
	);
}

export const DatePicker = Object.assign(DatePickerComposite, {
	Root,
	Label,
	Trigger,
	Value,
	Icon,
	Portal,
	Content,
	Calendar: DatePickerCalendar,
	Description,
	ErrorMessage,
});
