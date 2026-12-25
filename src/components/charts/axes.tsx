import { AxisBottom, AxisLeft } from '@visx/axis';
import type { ComponentProps } from 'react';
import { readable } from './geometry';

type BottomProps = ComponentProps<typeof AxisBottom>;
type LeftProps = ComponentProps<typeof AxisLeft>;

const words = { fill: 'var(--soft)', fontSize: 12, fontFamily: 'inherit' } as const;

function readably(format: BottomProps['tickFormat']): BottomProps['tickFormat'] {
  return format && ((...tick) => readable(format(...tick) ?? ''));
}

/** The horizontal axis: a hairline, short words below it, no ticks. Both axes are for the eye only: the table of the chart
 *  says the same to a screen reader. */
export function BottomAxis(props: BottomProps) {
  return (
    <g aria-hidden>
      <AxisBottom
        hideTicks
        stroke="var(--field)"
        tickLabelProps={{ ...words, textAnchor: 'middle', dy: '0.4em', className: 'num' }}
        {...props}
        tickFormat={readably(props.tickFormat)}
      />
    </g>
  );
}

/** The vertical axis: only its words. The lines behind the marks carry the eye. */
export function LeftAxis({ width, ...props }: LeftProps & { width: number }) {
  return (
    <g aria-hidden>
      <GridLines scale={props.scale} width={width} count={props.numTicks ?? 5} values={props.tickValues} />
      <AxisLeft
        hideAxisLine
        hideTicks
        numTicks={5}
        tickLabelProps={{ ...words, textAnchor: 'end', dx: '-0.4em', dy: '0.32em', className: 'num' }}
        {...props}
        tickFormat={readably(props.tickFormat)}
      />
    </g>
  );
}

type GridProps = {
  scale: LeftProps['scale'];
  width: number;
  count: number;
  values?: LeftProps['tickValues'];
};

/** Hairlines across the picture at the ticks. */
export function GridLines({ scale, width, count, values }: GridProps) {
  const ticks = values ?? ('ticks' in scale ? scale.ticks(count) : []);
  return (
    <g aria-hidden>
      {ticks.map((tick) => {
        // One kind of scale for each kind of value; visx leaves the pair to the caller.
        const y = Number((scale as (value: unknown) => unknown)(tick));
        return (
          <line
            key={String(tick)}
            x2={width}
            y1={y}
            y2={y}
            stroke="var(--rule)"
            shapeRendering="crispEdges"
          />
        );
      })}
    </g>
  );
}
