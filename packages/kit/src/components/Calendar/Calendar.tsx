import { Tooltip } from "../Tooltip/Tooltip";
import "@codeui/styles/theme.css";
import "@codeui/styles/calendar.css";
import * as styles from "@codeui/styles/calendar";
import * as K from "@kobalte/core/calendar";
import type { PolymorphicProps } from "@kobalte/core/polymorphic";
import { Repeat, Show, omit } from "solid-js";
import type { JSX, ValidComponent } from "@solidjs/web";
import { IconButton, type IconButtonProps } from "../../components/IconButton/IconButton";
import { NextIcon, PreviousIcon } from "../../icons";
import { mergeClasses } from "../../utils/css";

export type CalendarDateValue = K.DateValue;
export type CalendarSelectionMode = K.CalendarSelectionMode;
export type CalendarPart =
	| "root"
	| "header"
	| "heading"
	| "prevTrigger"
	| "nextTrigger"
	| "body"
	| "grid"
	| "gridHeaderCell"
	| "cellTrigger";
export type CalendarClasses = Partial<Record<CalendarPart, string>>;

export type CalendarRootProps<T extends ValidComponent = "div"> = PolymorphicProps<
	T,
	K.CalendarRootProps<T>
>;
function Root<T extends ValidComponent = "div">(props: CalendarRootProps<T>) {
	const local = props as CalendarRootProps<"div">;
	const others = omit(local, "class");
	return (
		<K.Root
			{...(others as K.CalendarRootProps)}
			data-cui="calendar"
			data-selection-mode={local.selectionMode}
			class={mergeClasses(styles.root, local.class)}
		/>
	);
}

export type CalendarHeaderProps<T extends ValidComponent = "header"> = PolymorphicProps<
	T,
	K.CalendarHeaderProps<T>
>;
function Header<T extends ValidComponent = "header">(props: CalendarHeaderProps<T>) {
	return (
		<K.Header<T>
			{...props}
			data-cui="calendar-header"
			class={mergeClasses(styles.header, props.class)}
		/>
	);
}

export type CalendarHeadingProps<T extends ValidComponent = "h2"> = PolymorphicProps<
	T,
	K.CalendarHeadingProps<T>
>;
function Heading<T extends ValidComponent = "h2">(props: CalendarHeadingProps<T>) {
	return (
		<K.Heading<T>
			{...props}
			data-cui="calendar-heading"
			class={mergeClasses(styles.heading, props.class)}
		/>
	);
}

type NavTriggerProps = Omit<IconButtonProps, "aria-label"> & {
	/** Accessible name. Defaults to the calendar translation ("Previous" or "Next"). */
	"aria-label"?: string;
	children?: JSX.Element;
};
export type CalendarPrevTriggerProps = NavTriggerProps & K.CalendarPrevTriggerOptions;
function PrevTrigger(props: CalendarPrevTriggerProps) {
	const others = omit(props, "class", "children");
	return (
		<Tooltip content={props["aria-label"] ?? "Previous month"}>
			<K.PrevTrigger
				as={IconButton}
				size="xs"
				variant="secondary"
				ghost
				{...(others as object)}
				data-cui="calendar-prev-trigger"
				class={mergeClasses(styles.navTrigger, props.class)}
			>
				{props.children ?? <PreviousIcon />}
			</K.PrevTrigger>
		</Tooltip>
	);
}

export type CalendarNextTriggerProps = NavTriggerProps & K.CalendarNextTriggerOptions;
function NextTrigger(props: CalendarNextTriggerProps) {
	const others = omit(props, "class", "children");
	return (
		<Tooltip content={props["aria-label"] ?? "Next month"}>
			<K.NextTrigger
				as={IconButton}
				size="xs"
				variant="secondary"
				ghost
				{...(others as object)}
				data-cui="calendar-next-trigger"
				class={mergeClasses(styles.navTrigger, props.class)}
			>
				{props.children ?? <NextIcon />}
			</K.NextTrigger>
		</Tooltip>
	);
}

export type CalendarBodyProps<T extends ValidComponent = "div"> = PolymorphicProps<
	T,
	K.CalendarBodyProps<T>
>;
function Body<T extends ValidComponent = "div">(props: CalendarBodyProps<T>) {
	return (
		<K.Body<T>
			{...props}
			data-cui="calendar-body"
			class={mergeClasses(styles.body, props.class)}
		/>
	);
}

export type CalendarGridProps<T extends ValidComponent = "table"> = PolymorphicProps<
	T,
	K.CalendarGridProps<T>
>;
function Grid<T extends ValidComponent = "table">(props: CalendarGridProps<T>) {
	return (
		<K.Grid<T>
			{...props}
			data-cui="calendar-grid"
			class={mergeClasses(styles.grid, props.class)}
		/>
	);
}

export type CalendarGridHeaderProps<T extends ValidComponent = "thead"> =
	PolymorphicProps<T, K.CalendarGridHeaderProps<T>>;
function GridHeader<T extends ValidComponent = "thead">(
	props: CalendarGridHeaderProps<T>,
) {
	return (
		<K.GridHeader<T>
			{...props}
			data-cui="calendar-grid-header"
			class={mergeClasses(styles.gridHeader, props.class)}
		/>
	);
}

export type CalendarGridHeaderRowProps<T extends ValidComponent = "tr"> =
	PolymorphicProps<T, K.CalendarGridHeaderRowProps<T>>;
function GridHeaderRow<T extends ValidComponent = "tr">(
	props: CalendarGridHeaderRowProps<T>,
) {
	return (
		<K.GridHeaderRow<T>
			{...props}
			data-cui="calendar-grid-header-row"
			class={mergeClasses(styles.gridHeaderRow, props.class)}
		/>
	);
}

export type CalendarGridHeaderCellProps<T extends ValidComponent = "th"> =
	PolymorphicProps<T, K.CalendarGridHeaderCellProps<T>>;
function GridHeaderCell<T extends ValidComponent = "th">(
	props: CalendarGridHeaderCellProps<T>,
) {
	return (
		<K.GridHeaderCell<T>
			{...props}
			data-cui="calendar-grid-header-cell"
			class={mergeClasses(styles.gridHeaderCell, props.class)}
		/>
	);
}

export type CalendarGridBodyProps<T extends ValidComponent = "tbody"> = PolymorphicProps<
	T,
	K.CalendarGridBodyProps<T>
>;
function GridBody<T extends ValidComponent = "tbody">(props: CalendarGridBodyProps<T>) {
	return (
		<K.GridBody<T>
			{...props}
			data-cui="calendar-grid-body"
			class={mergeClasses(styles.gridBody, props.class)}
		/>
	);
}

export type CalendarGridBodyRowProps<T extends ValidComponent = "tr"> = PolymorphicProps<
	T,
	K.CalendarGridBodyRowProps<T>
>;
function GridBodyRow<T extends ValidComponent = "tr">(
	props: CalendarGridBodyRowProps<T>,
) {
	return (
		<K.GridBodyRow<T>
			{...props}
			data-cui="calendar-grid-body-row"
			class={mergeClasses(styles.gridBodyRow, props.class)}
		/>
	);
}

export type CalendarGridBodyCellProps<T extends ValidComponent = "td"> = PolymorphicProps<
	T,
	K.CalendarGridBodyCellProps<T>
>;
function GridBodyCell<T extends ValidComponent = "td">(
	props: CalendarGridBodyCellProps<T>,
) {
	return (
		<K.GridBodyCell<T>
			{...props}
			data-cui="calendar-grid-body-cell"
			class={mergeClasses(styles.gridBodyCell, props.class)}
		/>
	);
}

export type CalendarGridBodyCellTriggerProps<T extends ValidComponent = "div"> =
	PolymorphicProps<T, K.CalendarGridBodyCellTriggerProps<T>>;
function GridBodyCellTrigger<T extends ValidComponent = "div">(
	props: CalendarGridBodyCellTriggerProps<T>,
) {
	return (
		<K.GridBodyCellTrigger<T>
			{...props}
			data-cui="calendar-cell-trigger"
			class={mergeClasses(styles.cellTrigger, props.class)}
		/>
	);
}

/** One month: weekday names over a grid of day cells. `offset` shifts it from the first visible month. */
export type CalendarMonthProps = {
	offset?: number;
	weekDayFormat?: K.CalendarGridOptions["weekDayFormat"];
	classes?: CalendarClasses;
};
function Month(props: CalendarMonthProps) {
	return (
		<Grid
			offset={props.offset ? { months: props.offset } : undefined}
			weekDayFormat={props.weekDayFormat ?? "short"}
			class={props.classes?.grid}
		>
			<GridHeader>
				<GridHeaderRow>
					{weekDay => (
						<GridHeaderCell class={props.classes?.gridHeaderCell}>
							{weekDay()}
						</GridHeaderCell>
					)}
				</GridHeaderRow>
			</GridHeader>
			<GridBody>
				{weekIndex => (
					<GridBodyRow weekIndex={weekIndex()}>
						{date => (
							<Show when={date()} fallback={<td class={styles.gridBodyCell} />}>
								{day => (
									<GridBodyCell date={day()}>
										<GridBodyCellTrigger class={props.classes?.cellTrigger} />
									</GridBodyCell>
								)}
							</Show>
						)}
					</GridBodyRow>
				)}
			</GridBody>
		</Grid>
	);
}

export type CalendarProps = K.CalendarRootProps & {
	class?: string;
	classes?: CalendarClasses;
	weekDayFormat?: K.CalendarGridOptions["weekDayFormat"];
	"aria-label"?: string;
};

/** A month grid with a heading and previous and next triggers. Shows one grid per month of `visibleDuration`. */
function CalendarComposite(props: CalendarProps) {
	const others = omit(props, "classes", "weekDayFormat", "class");
	const months = () => Math.max(1, props.visibleDuration?.months ?? 1);
	return (
		<Root
			{...(others as CalendarRootProps)}
			class={mergeClasses(props.classes?.root, props.class)}
		>
			<Header class={props.classes?.header}>
				<PrevTrigger class={props.classes?.prevTrigger} />
				<Heading class={props.classes?.heading} />
				<NextTrigger class={props.classes?.nextTrigger} />
			</Header>
			<Body class={props.classes?.body}>
				<Repeat count={months()}>
					{offset => (
						<Month
							offset={offset}
							weekDayFormat={props.weekDayFormat}
							classes={props.classes}
						/>
					)}
				</Repeat>
			</Body>
		</Root>
	);
}

export const Calendar = Object.assign(CalendarComposite, {
	Root,
	Header,
	Heading,
	PrevTrigger,
	NextTrigger,
	Body,
	Month,
	Grid,
	GridHeader,
	GridHeaderRow,
	GridHeaderCell,
	GridBody,
	GridBodyRow,
	GridBodyCell,
	GridBodyCellTrigger,
});
