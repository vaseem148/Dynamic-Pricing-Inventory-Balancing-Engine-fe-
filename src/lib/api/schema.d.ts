// Written by `pnpm gen:api` from the OpenAPI document of the Thaman API. Do not edit.

export interface paths {
    "/api/v1/health": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Health
         * @description Is the API up, and is the market ready for visitors?
         */
        get: operations["health"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/session": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Me
         * @description Who am I, what may I do, and what time is it in the market?
         */
        get: operations["me"];
        /**
         * Change Role
         * @description Looks at the same desk as somebody else.
         */
        put: operations["changeRole"];
        /**
         * Sign In
         * @description Opens a desk of your own: the same market for everybody, and from then on your decisions only. A browser that has
         *     a desk already keeps it and only changes the role.
         */
        post: operations["signIn"];
        /**
         * Sign Out
         * @description Ends the visit in this browser, and throws its desk away.
         */
        delete: operations["signOut"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/session/fresh": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Start Again
         * @description Throws this desk away and starts at the first day.
         */
        post: operations["startAgain"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/clock": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Set Clock
         * @description Lets the day pass, or stops it.
         */
        put: operations["setClock"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/clock/next": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Next Day
         * @description Ends the day now. The night is worked out in the background; the stream says when it is over.
         */
        post: operations["nextDay"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stream/ticket": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Stream Ticket
         * @description A one-time address for the live stream.
         */
        post: operations["streamTicket"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/today": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Today
         * @description How the chain is doing, what waits for a decision, and what comes next. A store manager sees the own store.
         */
        get: operations["today"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/proposals": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Proposals
         * @description The prices that were worked out in the last night, the most valuable first.
         */
        get: operations["proposals"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/proposals/{proposal_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Proposal
         * @description Why this price: every price of the ladder with its sales and profit, the rules, and what could be wrong.
         */
        get: operations["proposal"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/proposals/{proposal_id}/price": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Suggest Price
         * @description Puts another price of the ladder in place of the computed one.
         */
        put: operations["suggestPrice"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/proposals/decide": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Decide Proposals
         * @description Says yes or no to one or many, or undoes it on the same day. Each one is checked again; one that fails does not
         *     stop the others.
         */
        post: operations["decideProposals"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/changes": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Changes
         * @description Decided prices: planned, on the shelf, taken back. The newest first.
         */
        get: operations["changes"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/changes/{change_id}/take-back": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Take Back
         * @description Back to the old price: at once if it is not on the shelf yet, else in the coming night.
         */
        post: operations["takeBack"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/catalogue": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Catalogue
         * @description Everything that does not change during a visit: stores, clusters, categories, groups.
         */
        get: operations["catalogue"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/products": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Products
         * @description All products with their prices, sales and how strongly buyers react.
         */
        get: operations["products"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/products/{product_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Product
         * @description One product: two years of prices and sales, its stores, its rivals and its neighbours.
         */
        get: operations["product"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/calendar": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Calendar
         * @description Ramadan, Eid, the shopping festivals and the rest, and what each of them does to sales.
         */
        get: operations["calendar"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/labels": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Labels
         * @description How many labels of each store show the right price.
         */
        get: operations["labels"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/labels/{store_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Store Labels
         * @description The whole shelf of one store.
         */
        get: operations["storeLabels"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/labels/{store_id}/mend": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Mend Labels
         * @description Somebody went there and put the silent labels right.
         */
        post: operations["mendLabels"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/exports/tills.csv": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Tills File
         * @description The prices of today for the tills of one store, as a CSV file.
         */
        get: operations["tillsFile"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/exports/shop.json": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Shop Feed
         * @description The prices of today for the shop on the net.
         */
        get: operations["shopFeed"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/markdowns": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Markdowns
         * @description The plans for the packs that go off soon, the most valuable first.
         */
        get: operations["markdowns"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/markdowns/{markdown_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Markdown
         * @description One plan: its steps, the usual rule beside it, and what each percentage today would bring.
         */
        get: operations["markdown"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/markdowns/decide": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Decide Markdowns
         * @description Says yes or no to one or many plans, or undoes it on the same day. An approved plan goes on by itself until the
         *     last day.
         */
        post: operations["decideMarkdowns"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/balance": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Balance
         * @description Too much here, too little there: the lorries for tomorrow, and why move, mark down or wait.
         */
        get: operations["balance"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/balance/decide": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Decide Lorries
         * @description Says yes or no to lorries, or undoes it before the night.
         */
        post: operations["decideLorries"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/experiments": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Experiments
         * @description All experiments, the running ones first.
         */
        get: operations["experiments"];
        put?: never;
        /**
         * Start Experiment
         * @description Starts tomorrow morning.
         */
        post: operations["startExperiment"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/experiments/{experiment_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Experiment
         * @description One experiment day by day.
         */
        get: operations["experiment"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/experiments/plan": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Plan Experiment
         * @description Which stores would be compared, and how long until a difference shows. Changes nothing.
         */
        post: operations["planExperiment"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/experiments/{experiment_id}/stop": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Stop Experiment
         * @description Ends it before its time, or takes over the result.
         */
        post: operations["stopExperiment"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/lab": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Lab
         * @description Four rules for prices in the same markets, and the runs of this desk.
         */
        get: operations["lab"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/lab/runs": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Start Lab Run
         * @description Runs rules of your choice in fresh markets, in the background.
         */
        post: operations["startLabRun"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/lab/runs/{run_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Lab Run
         * @description How far a run is, and its result.
         */
        get: operations["labRun"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/truth": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Truth
         * @description Every guess of the model beside the truth of the simulated market.
         */
        get: operations["truth"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/rules": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Rules
         * @description The limits that every proposal keeps.
         */
        get: operations["rules"];
        /**
         * Change Rules
         * @description New limits. The proposals of the next night keep them.
         */
        put: operations["changeRules"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/log": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Log
         * @description Who did what, the newest first.
         */
        get: operations["log"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        /** Health */
        Health: {
            /**
             * Status
             * @enum {string}
             */
            status: "ok" | "warming_up";
            /** Version */
            version: string;
            /**
             * Today
             * Format: date
             * @example 2027-03-14
             */
            today: string;
            /**
             * Progress Percent
             * @description While it is warming up: how far the first start has come.
             */
            progress_percent?: number | null;
        };
        /**
         * Clock
         * @description The market has a time of its own. A day passes in a few minutes, only while somebody of this desk looks.
         */
        Clock: {
            /**
             * Day
             * Format: date
             * @description Today in the market.
             * @example 2027-03-14
             */
            day: string;
            /**
             * Day Number
             * @description Days since the shop began with Thaman: 0 on 18 January 2027, 14 when a visit begins.
             */
            day_number: number;
            /**
             * Last Day Number
             * @description The market ends after this day; then the desk can start again.
             */
            last_day_number: number;
            /** Playing */
            playing: boolean;
            /** Seconds Per Day */
            seconds_per_day: number;
            /**
             * Seconds Passed
             * @description How much of today is over, in seconds of our time.
             */
            seconds_passed: number;
            /**
             * Closing
             * @description The day is over and the night is being worked out.
             */
            closing: boolean;
        };
        /** Me */
        Me: {
            /**
             * Role
             * @enum {string}
             */
            role: "analyst" | "manager" | "store" | "viewer";
            /**
             * Name
             * @description The made-up person of this role.
             */
            name: string;
            /**
             * Store Id
             * @description The store of a store manager; null for everybody else.
             */
            store_id: number | null;
            /** May */
            may: ("suggest_prices" | "decide_prices" | "decide_markdowns" | "decide_lorries" | "mend_labels" | "run_experiments" | "edit_rules" | "run_lab")[];
            clock: components["schemas"]["Clock"];
        };
        /** FieldError */
        FieldError: {
            /** Field */
            field: string;
            /** Code */
            code: string;
            /** Message */
            message: string;
        };
        /**
         * ProblemDocument
         * @description An error (RFC 9457). `code` is for programs and never changes; `detail` is for people.
         */
        ProblemDocument: {
            /** Type */
            type: string;
            /** Title */
            title: string;
            /** Status */
            status: number;
            /** Code */
            code: string;
            /** Detail */
            detail: string;
            /** Errors */
            errors?: components["schemas"]["FieldError"][] | null;
        };
        /** SignIn */
        SignIn: {
            /**
             * Role
             * @enum {string}
             */
            role: "analyst" | "manager" | "store" | "viewer";
            /**
             * Store Id
             * @description Only for a store manager. Without it, the first store.
             */
            store_id?: number | null;
        };
        /** SetClock */
        SetClock: {
            /** Playing */
            playing: boolean;
        };
        /**
         * StreamTicket
         * @description The live stream goes straight to the API, because a serverless web site cannot hold it open. The ticket in the
         *     address works once and for a short time.
         */
        StreamTicket: {
            /** Url */
            url: string;
            /** Expires In Seconds */
            expires_in_seconds: number;
        };
        /**
         * AgainstOldRule
         * @description The same shoppers on the same days, once with the decisions of this desk and once with the old rule (cost plus a
         *     fixed margin). Possible only in a simulated market, and therefore the true difference, not an estimate.
         */
        AgainstOldRule: {
            /** Days */
            days: components["schemas"]["DayAgainstOldRule"][];
            /**
             * Gain Fils
             * @description Money in fils: 100 fils are one dirham.
             */
            gain_fils: number;
            /**
             * Gain Percent
             * @description 12.5 means 12.5 percent.
             */
            gain_percent: number;
        };
        /** DayAgainstOldRule */
        DayAgainstOldRule: {
            /**
             * Day
             * Format: date
             * @example 2027-03-14
             */
            day: string;
            /**
             * Ours Fils
             * @description Money in fils: 100 fils are one dirham.
             */
            ours_fils: number;
            /**
             * Old Rule Fils
             * @description Money in fils: 100 fils are one dirham.
             */
            old_rule_fils: number;
        };
        /** DayFigures */
        DayFigures: {
            /**
             * Day
             * Format: date
             * @example 2027-03-14
             */
            day: string;
            /**
             * Sales Fils
             * @description What customers paid, VAT included.
             */
            sales_fils: number;
            /**
             * Profit Fils
             * @description Sales without VAT, minus the cost of what was sold and thrown away.
             */
            profit_fils: number;
            /** Units */
            units: number;
            /** Visits */
            visits: number;
            /**
             * Wasted Fils
             * @description Cost of what was thrown away.
             */
            wasted_fils: number;
            /**
             * Empty Shelf Percent
             * @description Share of the opening time in which a product was sold out.
             */
            empty_shelf_percent: number;
        };
        /** EventSoon */
        EventSoon: {
            /**
             * Code
             * @enum {string}
             */
            code: "ramadan" | "eid_al_fitr" | "eid_al_adha" | "shopping_festival" | "summer_surprises" | "white_friday" | "back_to_school" | "national_day" | "pay_day" | "heat";
            name: components["schemas"]["Words"];
            /**
             * Starts
             * Format: date
             * @example 2027-03-14
             */
            starts: string;
            /**
             * Ends
             * Format: date
             * @example 2027-03-14
             */
            ends: string;
            /**
             * Days Until
             * @description 0 or less while it is on.
             */
            days_until: number;
            /** Depends On The Moon */
            depends_on_the_moon: boolean;
            /** Strongest Category Id */
            strongest_category_id: number;
            /**
             * Strongest Percent
             * @description How much more of that category was sold in the last ones.
             */
            strongest_percent: number;
        };
        /**
         * NewsItem
         * @description One line of what happened, newest first. The values belong to the code.
         */
        NewsItem: {
            /** Id */
            id: number;
            /**
             * Code
             * @enum {string}
             */
            code: "day_closed" | "prices_live" | "labels_silent" | "sold_out" | "waste" | "rival_moved" | "cost_moved" | "experiment_clear" | "experiment_stopped" | "lorries_arrived" | "event_starts" | "event_ends" | "proposals_ready";
            /**
             * Day
             * Format: date
             * @example 2027-03-14
             */
            day: string;
            /** Count */
            count?: number | null;
            /** Percent */
            percent?: number | null;
            /** Fils */
            fils?: number | null;
            /** Product Id */
            product_id?: number | null;
            /** Category Id */
            category_id?: number | null;
            /** Store Id */
            store_id?: number | null;
            /** Rival Id */
            rival_id?: number | null;
            /** Experiment Id */
            experiment_id?: number | null;
            /** Event */
            event?: ("ramadan" | "eid_al_fitr" | "eid_al_adha" | "shopping_festival" | "summer_surprises" | "white_friday" | "back_to_school" | "national_day" | "pay_day" | "heat") | null;
        };
        /** ToDoItem */
        ToDoItem: {
            /**
             * Kind
             * @enum {string}
             */
            kind: "proposals" | "markdowns" | "lorries" | "silent_labels" | "experiments";
            /** Count */
            count: number;
            /**
             * Worth Fils
             * @description What it should earn if it is done; null where that has no meaning.
             */
            worth_fils: number | null;
        };
        /** TodayPage */
        TodayPage: {
            yesterday: components["schemas"]["DayFigures"];
            /** @description The same weekday one week before yesterday. */
            week_before: components["schemas"]["DayFigures"];
            /**
             * Last Days
             * @description The last 28 days, oldest first.
             */
            last_days: components["schemas"]["DayFigures"][];
            against_old_rule: components["schemas"]["AgainstOldRule"];
            /** To Do */
            to_do: components["schemas"]["ToDoItem"][];
            /** Events */
            events: components["schemas"]["EventSoon"][];
            /** News */
            news: components["schemas"]["NewsItem"][];
        };
        /**
         * Words
         * @description A name in both languages.
         */
        Words: {
            /** En */
            en: string;
            /** Ar */
            ar: string;
        };
        /**
         * Driver
         * @description One reason for a price, the strongest first. `value` belongs to the code: percent for costs and rivals, days of
         *     stock for the stock, days until it starts for an event, how strongly people react for the buyers.
         */
        Driver: {
            /**
             * Code
             * @enum {string}
             */
            code: "cost_up" | "cost_down" | "loyal_buyers" | "careful_buyers" | "rivals_higher" | "rivals_lower" | "stock_high" | "stock_low" | "event_near" | "margin_thin" | "brings_customers";
            /** Value */
            value: number;
            /** Event */
            event?: ("ramadan" | "eid_al_fitr" | "eid_al_adha" | "shopping_festival" | "summer_surprises" | "white_friday" | "back_to_school" | "national_day" | "pay_day" | "heat") | null;
        };
        /** FilsEstimate */
        FilsEstimate: {
            /**
             * Value
             * @description Money in fils: 100 fils are one dirham.
             */
            value: number;
            /**
             * Low
             * @description Money in fils: 100 fils are one dirham.
             */
            low: number;
            /**
             * High
             * @description Money in fils: 100 fils are one dirham.
             */
            high: number;
        };
        /** ProposalList */
        ProposalList: {
            /** Items */
            items: components["schemas"]["ProposalRow"][];
            /** Open */
            open: number;
            /**
             * Worth Fils
             * @description Expected gain per week of all open ones together.
             */
            worth_fils: number;
            /**
             * Decide Until
             * Format: date
             * @example 2027-03-14
             */
            decide_until: string;
        };
        /**
         * ProposalRow
         * @description One price of one product in one cluster of stores, prepared in the night for the next review of its category.
         */
        ProposalRow: {
            /** Id */
            id: number;
            /** Product Id */
            product_id: number;
            /** Category Id */
            category_id: number;
            /** Cluster Id */
            cluster_id: number;
            /**
             * Now Fils
             * @description Money in fils: 100 fils are one dirham.
             */
            now_fils: number;
            /**
             * New Fils
             * @description Money in fils: 100 fils are one dirham.
             */
            new_fils: number;
            /**
             * Change Percent
             * @description 12.5 means 12.5 percent.
             */
            change_percent: number;
            /**
             * Margin Now Percent
             * @description 12.5 means 12.5 percent.
             */
            margin_now_percent: number;
            /**
             * Margin New Percent
             * @description 12.5 means 12.5 percent.
             */
            margin_new_percent: number;
            /** @description What the new price brings more than today's, per week: the profit of the whole group of products, the room that it leaves to other prices of its category, and the customers that it brings (room_fils and visits_fils of its option). */
            gain: components["schemas"]["FilsEstimate"];
            /**
             * Sure Percent
             * @description How likely it is that the new price earns more than today's.
             */
            sure_percent: number;
            /** @description The strongest reason. */
            driver: components["schemas"]["Driver"];
            /**
             * Decided By Rule
             * @description The rule that kept the price from going further, if one did.
             */
            decided_by_rule: ("least_margin" | "largest_step" | "rest_days" | "known_value" | "permission" | "stock" | "price_level" | "labels_per_night") | null;
            /**
             * State
             * @enum {string}
             */
            state: "open" | "approved" | "rejected" | "expired";
            /**
             * Starts
             * Format: date
             * @description The morning on which it would be on the shelf.
             * @example 2027-03-14
             */
            starts: string;
            /**
             * Suggested By
             * @description A person put another price in place of the computed one.
             */
            suggested_by: string | null;
            /** Decided By */
            decided_by: string | null;
            /** Decided At */
            decided_at: string | null;
        };
        /**
         * Estimate
         * @description A number that was worked out from sales, with the range that holds the real one nine times out of ten.
         */
        Estimate: {
            /** Value */
            value: number;
            /** Low */
            low: number;
            /** High */
            high: number;
        };
        /** PastPrice */
        PastPrice: {
            /**
             * Starts
             * Format: date
             * @example 2027-03-14
             */
            starts: string;
            /**
             * Price Fils
             * @description Money in fils: 100 fils are one dirham.
             */
            price_fils: number;
            /** Units Per Week */
            units_per_week: number;
        };
        /**
         * PriceOption
         * @description One price of the ladder, and what would happen with it.
         */
        PriceOption: {
            /**
             * Price Fils
             * @description Money in fils: 100 fils are one dirham.
             */
            price_fils: number;
            /**
             * Units
             * @description Expected per week, all stores of the cluster.
             */
            units: number;
            /** Units Low */
            units_low: number;
            /** Units High */
            units_high: number;
            /** @description Of the whole group per week, because buyers move between its products. */
            profit: components["schemas"]["FilsEstimate"];
            /** @description More than with today's price, per week: profit - profit of today's price + room_fils + visits_fils. */
            gain: components["schemas"]["FilsEstimate"];
            /**
             * Room Fils
             * @description A category may not become dearer than its costs. A cut leaves room for other prices (above 0), a rise takes some of it (below 0); this is what the others earn with it per week, and it is part of the gain.
             */
            room_fils: number;
            /**
             * Visits Fils
             * @description Where the products that everybody compares are cheap, people come more often and buy other things too. What they bring per week because of this price, below 0 for a rise; part of the gain. 0 for a product that nobody compares.
             */
            visits_fils: number;
            /**
             * Sure Percent
             * @description How likely it is that this price earns more than today's.
             */
            sure_percent: number;
            /** Allowed */
            allowed: boolean;
            /** Stopped By */
            stopped_by: ("least_margin" | "largest_step" | "rest_days" | "known_value" | "permission" | "stock" | "price_level" | "labels_per_night") | null;
        };
        /** ProposalPage */
        ProposalPage: {
            proposal: components["schemas"]["ProposalRow"];
            /**
             * Options
             * @description The ladder around today's price, cheapest first.
             */
            options: components["schemas"]["PriceOption"][];
            /** @description Percent fewer sold when the price rises by one percent. */
            reaction: components["schemas"]["Estimate"];
            /** Learned From Weeks */
            learned_from_weeks: number;
            /**
             * Learned From Prices
             * @description How many different prices this product had here in two years.
             */
            learned_from_prices: number;
            /** Drivers */
            drivers: components["schemas"]["Driver"][];
            /** Rules */
            rules: components["schemas"]["RuleCheck"][];
            /**
             * Neighbours
             * @description What happens to the other products of the group.
             */
            neighbours: components["schemas"]["SideEffect"][];
            /** Rivals */
            rivals: components["schemas"]["RivalNow"][];
            /** Stock Days */
            stock_days: number;
            /**
             * Event
             * @description An event that is included in the expected sales.
             */
            event: ("ramadan" | "eid_al_fitr" | "eid_al_adha" | "shopping_festival" | "summer_surprises" | "white_friday" | "back_to_school" | "national_day" | "pay_day" | "heat") | null;
            /** @description The gain if people react as strongly as the range allows (low) or as weakly (high). */
            if_wrong: components["schemas"]["FilsEstimate"];
            /**
             * Past
             * @description The prices before today's and today's, the oldest first.
             */
            past: components["schemas"]["PastPrice"][];
            /** Note */
            note: string | null;
        };
        /** RivalNow */
        RivalNow: {
            /** Rival Id */
            rival_id: number;
            /**
             * Price Fils
             * @description Money in fils: 100 fils are one dirham.
             */
            price_fils: number;
        };
        /**
         * RuleCheck
         * @description A rule, its limit and what the proposal has. The unit belongs to the rule: percent, days or labels.
         */
        RuleCheck: {
            /**
             * Code
             * @enum {string}
             */
            code: "least_margin" | "largest_step" | "rest_days" | "known_value" | "permission" | "stock" | "price_level" | "labels_per_night";
            /** Limit */
            limit: number;
            /** Value */
            value: number;
            /** Kept */
            kept: boolean;
            /**
             * Decided
             * @description Without this rule the price would have been another one.
             */
            decided: boolean;
        };
        /** SideEffect */
        SideEffect: {
            /** Product Id */
            product_id: number;
            /** Units Per Week */
            units_per_week: number;
            /**
             * Profit Fils
             * @description Money in fils: 100 fils are one dirham.
             */
            profit_fils: number;
        };
        /** SuggestPrice */
        SuggestPrice: {
            /**
             * Price Fils
             * @description Money in fils: 100 fils are one dirham.
             */
            price_fils: number;
            /** Note */
            note?: string | null;
        };
        /**
         * Outcome
         * @description What became of one item of a decision about many. `problem` says why it was not done.
         */
        Outcome: {
            /** Id */
            id: number;
            /** Done */
            done: boolean;
            /** Problem */
            problem?: ("not_found" | "already_decided" | "too_late" | "against_a_rule" | "not_yours") | null;
            /** Rule */
            rule?: ("least_margin" | "largest_step" | "rest_days" | "known_value" | "permission" | "stock" | "price_level" | "labels_per_night") | null;
        };
        /** Outcomes */
        Outcomes: {
            /** Results */
            results: components["schemas"]["Outcome"][];
            /** Done */
            done: number;
            /** Refused */
            refused: number;
        };
        /** DecideProposals */
        DecideProposals: {
            /** Ids */
            ids: number[];
            /**
             * Decision
             * @description `reopen` undoes a yes or a no of the same day: it can be decided again, until the night begins.
             * @enum {string}
             */
            decision: "approve" | "reject" | "reopen";
            /**
             * Reason
             * @description Asked for when it is a no.
             */
            reason?: ("too_risky" | "bad_moment" | "supplier_talks" | "customer_trust" | "other") | null;
            /** Note */
            note?: string | null;
        };
        /**
         * PriceChange
         * @description A decided price on its way to the shelf, or there.
         */
        PriceChange: {
            /** Id */
            id: number;
            /** Product Id */
            product_id: number;
            /** Cluster Id */
            cluster_id: number;
            /**
             * Old Fils
             * @description Money in fils: 100 fils are one dirham.
             */
            old_fils: number;
            /**
             * New Fils
             * @description Money in fils: 100 fils are one dirham.
             */
            new_fils: number;
            /**
             * Starts
             * Format: date
             * @example 2027-03-14
             */
            starts: string;
            /**
             * State
             * @enum {string}
             */
            state: "planned" | "on_shelf" | "taken_back";
            /**
             * Source
             * @enum {string}
             */
            source: "proposal" | "suggestion" | "experiment" | "take_back";
            /** Labels */
            labels: number;
            /** Labels Right */
            labels_right: number;
            /** Labels Silent */
            labels_silent: number;
            /** By */
            by: string;
            /** Reason */
            reason: ("too_risky" | "bad_moment" | "supplier_talks" | "customer_trust" | "other") | null;
            /** Note */
            note: string | null;
            /** @description What it has earned since it is on the shelf, against what the old price would have earned: the profit of its group, and what it leaves to other prices and brings in visits, as in the gain of its proposal. Told once a week is over. */
            gain_so_far: components["schemas"]["FilsEstimate"] | null;
        };
        /** PriceChangeList */
        PriceChangeList: {
            /** Items */
            items: components["schemas"]["PriceChange"][];
        };
        /** TakeBack */
        TakeBack: {
            /**
             * Reason
             * @default other
             * @enum {string}
             */
            reason?: "too_risky" | "bad_moment" | "supplier_talks" | "customer_trust" | "other";
            /** Note */
            note?: string | null;
        };
        /** Catalogue */
        Catalogue: {
            chain: components["schemas"]["Words"];
            /** Clusters */
            clusters: components["schemas"]["Cluster"][];
            /** Stores */
            stores: components["schemas"]["Store"][];
            /** Categories */
            categories: components["schemas"]["Category"][];
            /** Groups */
            groups: components["schemas"]["Group"][];
            /** Rivals */
            rivals: components["schemas"]["Rival"][];
        };
        /** Category */
        Category: {
            /** Id */
            id: number;
            /**
             * Key
             * @description For the picture of the category: `bread`, `dairy`, `meat`, `produce`, `rice`, ...
             */
            key: string;
            name: components["schemas"]["Words"];
            /**
             * Fresh
             * @description Goes off within days: has markdowns.
             */
            fresh: boolean;
            /**
             * Review Weekday
             * @description Prices of the category change on this day. Monday is 1.
             */
            review_weekday: number;
        };
        /**
         * Cluster
         * @description Stores whose customers shop alike. A price is the same in all stores of a cluster.
         */
        Cluster: {
            /** Id */
            id: number;
            name: components["schemas"]["Words"];
            /** Store Ids */
            store_ids: number[];
        };
        /**
         * Group
         * @description Products that can stand in for each other, such as all the milk.
         */
        Group: {
            /** Id */
            id: number;
            /** Category Id */
            category_id: number;
            name: components["schemas"]["Words"];
        };
        /** Rival */
        Rival: {
            /** Id */
            id: number;
            /** Name */
            name: string;
        };
        /** Store */
        Store: {
            /** Id */
            id: number;
            name: components["schemas"]["Words"];
            /**
             * Emirate
             * @enum {string}
             */
            emirate: "dubai" | "sharjah" | "abu_dhabi";
            /** Cluster Id */
            cluster_id: number;
            /** Latitude */
            latitude: number;
            /** Longitude */
            longitude: number;
            /** Households */
            households: number;
        };
        /** ProductList */
        ProductList: {
            /** Items */
            items: components["schemas"]["ProductRow"][];
        };
        /** ProductRow */
        ProductRow: {
            /** Id */
            id: number;
            name: components["schemas"]["Words"];
            /** Brand */
            brand: string;
            /**
             * Size
             * @description As on the pack: `1 L`, `500 g`, `6 x 1.5 L`.
             */
            size: string;
            /**
             * Unit Price
             * @description What the small line of a label compares by: `kg`, `L`, `100 g`, `piece`.
             */
            unit_price: string;
            /**
             * Units Per Pack
             * @description How many of that unit are in the pack: 1.5 for 1.5 L.
             */
            units_per_pack: number;
            /** Group Id */
            group_id: number;
            /** Category Id */
            category_id: number;
            /**
             * Known Value
             * @description Everybody knows what it costs, so it makes the shop look dear or cheap.
             */
            known_value: boolean;
            /**
             * Needs Permission
             * @description A price rise needs the permission of the Ministry of Economy.
             */
            needs_permission: boolean;
            /**
             * Prices Fils
             * @description On the shelf today, one for each cluster, in the order of clusters.
             */
            prices_fils: number[];
            /**
             * Cost Fils
             * @description Money in fils: 100 fils are one dirham.
             */
            cost_fils: number;
            /**
             * Margin Percent
             * @description Of the price without VAT, mean over the clusters.
             */
            margin_percent: number;
            /** Units Last Week */
            units_last_week: number;
            /**
             * Change Percent
             * @description Units of the last 4 weeks against the 4 weeks before.
             */
            change_percent: number;
            /** @description Percent fewer sold when the price rises by one percent (a positive number). */
            reaction: components["schemas"]["Estimate"];
            /**
             * Stock Days
             * @description How long the stock lasts at the present speed, all stores.
             */
            stock_days: number;
            /**
             * Weeks
             * @description Units of the last 12 weeks, oldest first.
             */
            weeks: number[];
            /**
             * Proposal Ids
             * @description Open proposals for this product.
             */
            proposal_ids: number[];
        };
        /**
         * Neighbour
         * @description Another product of the group, and what it takes over.
         */
        Neighbour: {
            /** Product Id */
            product_id: number;
            /**
             * Price Fils
             * @description Money in fils: 100 fils are one dirham.
             */
            price_fils: number;
            /**
             * Takes Percent
             * @description Of the buyers who leave this product, the share that takes that one.
             */
            takes_percent: number;
        };
        /** ProductInCluster */
        ProductInCluster: {
            /** Cluster Id */
            cluster_id: number;
            /**
             * Price Fils
             * @description Money in fils: 100 fils are one dirham.
             */
            price_fils: number;
            reaction: components["schemas"]["Estimate"];
            /** Units Last Week */
            units_last_week: number;
            /**
             * Profit Last Week Fils
             * @description Money in fils: 100 fils are one dirham.
             */
            profit_last_week_fils: number;
            /**
             * Price Since
             * Format: date
             * @example 2027-03-14
             */
            price_since: string;
        };
        /** ProductInStore */
        ProductInStore: {
            /** Store Id */
            store_id: number;
            /** Units */
            units: number;
            /** Days */
            days: number;
            /**
             * State
             * @enum {string}
             */
            state: "sold_out" | "short" | "fine" | "too_much";
            /**
             * Label
             * @enum {string}
             */
            label: "right" | "waiting" | "silent";
        };
        /** ProductPage */
        ProductPage: {
            product: components["schemas"]["ProductRow"];
            /** Clusters */
            clusters: components["schemas"]["ProductInCluster"][];
            /**
             * Weeks
             * @description Two years, oldest first.
             */
            weeks: components["schemas"]["ProductWeek"][];
            /** Stores */
            stores: components["schemas"]["ProductInStore"][];
            /**
             * Rivals
             * @description Only for products everybody knows; the others are not compared.
             */
            rivals: components["schemas"]["RivalPrice"][];
            /** Neighbours */
            neighbours: components["schemas"]["Neighbour"][];
            /**
             * Leave Percent
             * @description Of the buyers who leave this product, the share that buys none here.
             */
            leave_percent: number;
        };
        /** ProductWeek */
        ProductWeek: {
            /**
             * Starts
             * Format: date
             * @example 2027-03-14
             */
            starts: string;
            /** Units */
            units: number;
            /**
             * Price Fils
             * @description Mean price on the shelf, over the packs that were sold.
             */
            price_fils: number;
            /**
             * Cost Fils
             * @description Money in fils: 100 fils are one dirham.
             */
            cost_fils: number;
            /** Offer */
            offer: boolean;
            /** Event */
            event?: ("ramadan" | "eid_al_fitr" | "eid_al_adha" | "shopping_festival" | "summer_surprises" | "white_friday" | "back_to_school" | "national_day" | "pay_day" | "heat") | null;
        };
        /** RivalPrice */
        RivalPrice: {
            /** Rival Id */
            rival_id: number;
            /**
             * Price Fils
             * @description Money in fils: 100 fils are one dirham.
             */
            price_fils: number;
            /**
             * Seen
             * Format: date
             * @example 2027-03-14
             */
            seen: string;
        };
        /** CalendarEvent */
        CalendarEvent: {
            /**
             * Code
             * @enum {string}
             */
            code: "ramadan" | "eid_al_fitr" | "eid_al_adha" | "shopping_festival" | "summer_surprises" | "white_friday" | "back_to_school" | "national_day" | "pay_day" | "heat";
            name: components["schemas"]["Words"];
            /**
             * Starts
             * Format: date
             * @example 2027-03-14
             */
            starts: string;
            /**
             * Ends
             * Format: date
             * @example 2027-03-14
             */
            ends: string;
            /** Depends On The Moon */
            depends_on_the_moon: boolean;
            /** Past */
            past: boolean;
            /**
             * Effects
             * @description What it did in the past ones, strongest first.
             */
            effects: components["schemas"]["EventEffect"][];
        };
        /** CalendarPage */
        CalendarPage: {
            /**
             * Today
             * Format: date
             * @example 2027-03-14
             */
            today: string;
            /**
             * Last Day
             * Format: date
             * @example 2027-03-14
             */
            last_day: string;
            /** Events */
            events: components["schemas"]["CalendarEvent"][];
        };
        /** EventEffect */
        EventEffect: {
            /** Category Id */
            category_id: number;
            /** @description More (or less, negative) sold per day than without the event, same prices. */
            percent: components["schemas"]["Estimate"];
        };
        /** LabelsPage */
        LabelsPage: {
            /** Stores */
            stores: components["schemas"]["StoreLabels"][];
            /**
             * Last Night
             * @description Labels that changed in the last night.
             */
            last_night: number;
            /**
             * First Try Percent
             * @description 12.5 means 12.5 percent.
             */
            first_try_percent: number;
        };
        /** StoreLabels */
        StoreLabels: {
            /** Store Id */
            store_id: number;
            /** Labels */
            labels: number;
            /** Right */
            right: number;
            /** Waiting */
            waiting: number;
            /**
             * Silent
             * @description Did not answer after three tries: somebody has to go there.
             */
            silent: number;
        };
        /**
         * ShelfLabel
         * @description One label. The tills get their prices at night: until the night after a silent label was mended, they charge the
         *     lower of the two prices, so nobody pays more than the shelf says.
         */
        ShelfLabel: {
            /** Product Id */
            product_id: number;
            /**
             * State
             * @enum {string}
             */
            state: "right" | "waiting" | "silent";
            /**
             * Shows Fils
             * @description Money in fils: 100 fils are one dirham.
             */
            shows_fils: number;
            /**
             * Should Show Fils
             * @description Money in fils: 100 fils are one dirham.
             */
            should_show_fils: number;
            /**
             * Till Fils
             * @description Money in fils: 100 fils are one dirham.
             */
            till_fils: number;
            /**
             * Markdown Percent
             * @description 0, or what is off for the packs that go off soon.
             */
            markdown_percent: number;
            /** Tries */
            tries: number;
            /**
             * Since
             * Format: date
             * @example 2027-03-14
             */
            since: string;
        };
        /** StoreShelf */
        StoreShelf: {
            store: components["schemas"]["StoreLabels"];
            /** Labels */
            labels: components["schemas"]["ShelfLabel"][];
        };
        /** MendLabels */
        MendLabels: {
            /**
             * Product Ids
             * @description Without it: all silent ones.
             */
            product_ids?: number[] | null;
        };
        /** MarkdownList */
        MarkdownList: {
            /** Items */
            items: components["schemas"]["MarkdownRow"][];
            /** Open */
            open: number;
            /**
             * Worth Fils
             * @description Money in fils: 100 fils are one dirham.
             */
            worth_fils: number;
            /**
             * Wasted Last Week Fils
             * @description Money in fils: 100 fils are one dirham.
             */
            wasted_last_week_fils: number;
            /**
             * Wasted Old Rule Fils
             * @description Of the same week and the same shoppers with the old rules.
             */
            wasted_old_rule_fils: number;
        };
        /** MarkdownRow */
        MarkdownRow: {
            /** Id */
            id: number;
            /** Store Id */
            store_id: number;
            /** Product Id */
            product_id: number;
            /**
             * Units
             * @description Packs with this last day that are on the shelf.
             */
            units: number;
            /**
             * Last Day
             * Format: date
             * @example 2027-03-14
             */
            last_day: string;
            /**
             * Days Left
             * @description 1 means that today is the last day.
             */
            days_left: number;
            /**
             * Price Fils
             * @description Money in fils: 100 fils are one dirham.
             */
            price_fils: number;
            /** Steps */
            steps: components["schemas"]["MarkdownStep"][];
            /**
             * Money Fils
             * @description Expected from these packs with the plan, after the cost of throwing away.
             */
            money_fils: number;
            /**
             * Gain Over Nothing Fils
             * @description Money in fils: 100 fils are one dirham.
             */
            gain_over_nothing_fils: number;
            /**
             * Gain Over Usual Fils
             * @description Against the usual rule: 30 percent off in the last one to three days, by the life of the goods.
             */
            gain_over_usual_fils: number;
            /**
             * At Most Percent
             * @description The most that may come off if fewer are sold than expected. A yes to the plan allows it.
             */
            at_most_percent: number;
            /**
             * State
             * @enum {string}
             */
            state: "open" | "approved" | "rejected" | "over";
            /** Decided By */
            decided_by: string | null;
        };
        /** MarkdownStep */
        MarkdownStep: {
            /**
             * Day
             * Format: date
             * @example 2027-03-14
             */
            day: string;
            /** Percent Off */
            percent_off: number;
            /**
             * Price Fils
             * @description Money in fils: 100 fils are one dirham.
             */
            price_fils: number;
            /**
             * Sold
             * @description Expected on that day.
             */
            sold: number;
            /**
             * Left
             * @description Expected at closing time.
             */
            left: number;
        };
        /** Chance */
        Chance: {
            /** Left */
            left: number;
            /**
             * Percent
             * @description 12.5 means 12.5 percent.
             */
            percent: number;
        };
        /** MarkdownPage */
        MarkdownPage: {
            markdown: components["schemas"]["MarkdownRow"];
            /** Ways */
            ways: components["schemas"]["MarkdownWay"][];
            /** Today */
            today: components["schemas"]["PercentToday"][];
            /** Left At The End */
            left_at_the_end: components["schemas"]["Chance"][];
            /** Sold Per Day Normally */
            sold_per_day_normally: number;
            /**
             * Moving Instead Fils
             * @description What a store that needs them would make of them, if any.
             */
            moving_instead_fils: number | null;
        };
        /**
         * MarkdownWay
         * @description One way to deal with these packs, and what it brings.
         */
        MarkdownWay: {
            /**
             * Code
             * @enum {string}
             */
            code: "plan" | "usual" | "nothing";
            /**
             * Money Fils
             * @description Money in fils: 100 fils are one dirham.
             */
            money_fils: number;
            /** Sold */
            sold: number;
            /** Thrown Away */
            thrown_away: number;
        };
        /**
         * PercentToday
         * @description If this much comes off today, and the best is done on the days after.
         */
        PercentToday: {
            /** Percent Off */
            percent_off: number;
            /**
             * Price Fils
             * @description Money in fils: 100 fils are one dirham.
             */
            price_fils: number;
            /** Sold Today */
            sold_today: number;
            /**
             * Money Fils
             * @description Money in fils: 100 fils are one dirham.
             */
            money_fils: number;
        };
        /** DecideMarkdowns */
        DecideMarkdowns: {
            /** Ids */
            ids: number[];
            /**
             * Decision
             * @description `reopen` undoes a yes or a no of the same day: it can be decided again, until the night begins.
             * @enum {string}
             */
            decision: "approve" | "reject" | "reopen";
        };
        /** BalancePage */
        BalancePage: {
            /**
             * Day
             * Format: date
             * @example 2027-03-14
             */
            day: string;
            /** Stores */
            stores: components["schemas"]["StoreStock"][];
            /** Lorries */
            lorries: components["schemas"]["Lorry"][];
            /** Cases */
            cases: components["schemas"]["StockCase"][];
            /**
             * Gain Fils
             * @description Money in fils: 100 fils are one dirham.
             */
            gain_fils: number;
            /**
             * Cost Fils
             * @description Money in fils: 100 fils are one dirham.
             */
            cost_fils: number;
            /** Units */
            units: number;
            /** Kilometres */
            kilometres: number;
            /**
             * Empty Shelf Percent
             * @description 12.5 means 12.5 percent.
             */
            empty_shelf_percent: number;
            /**
             * Empty Shelf Without Percent
             * @description Expected for the next week if no lorry leaves.
             */
            empty_shelf_without_percent: number;
        };
        /** Lorry */
        Lorry: {
            /** Id */
            id: number;
            /** From Store Id */
            from_store_id: number;
            /** To Store Id */
            to_store_id: number;
            /** Kilometres */
            kilometres: number;
            /** Crates */
            crates: number;
            /** Crates Max */
            crates_max: number;
            /**
             * Cost Fils
             * @description Money in fils: 100 fils are one dirham.
             */
            cost_fils: number;
            /**
             * Gain Fils
             * @description After the cost of the lorry.
             */
            gain_fils: number;
            /** Lines */
            lines: components["schemas"]["LorryLine"][];
            /**
             * Leaves
             * Format: date
             * @example 2027-03-14
             */
            leaves: string;
            /**
             * State
             * @enum {string}
             */
            state: "open" | "approved" | "on_the_road" | "arrived" | "rejected" | "over";
            /** Decided By */
            decided_by: string | null;
        };
        /** LorryLine */
        LorryLine: {
            /** Product Id */
            product_id: number;
            /** Units */
            units: number;
            /** Crates */
            crates: number;
            /**
             * Gain Fils
             * @description Money in fils: 100 fils are one dirham.
             */
            gain_fils: number;
        };
        /**
         * StockCase
         * @description Too much of one product in one store, and the three things that can be done about it.
         */
        StockCase: {
            /** Product Id */
            product_id: number;
            /** Store Id */
            store_id: number;
            /**
             * Units
             * @description More than this store will sell in time.
             */
            units: number;
            /** Move To Store Id */
            move_to_store_id: number | null;
            /** Move Fils */
            move_fils: number | null;
            /**
             * Mark Down Fils
             * @description Money in fils: 100 fils are one dirham.
             */
            mark_down_fils: number;
            /**
             * Wait Fils
             * @description Money in fils: 100 fils are one dirham.
             */
            wait_fils: number;
            /**
             * Choice
             * @enum {string}
             */
            choice: "move" | "mark_down" | "wait";
        };
        /** StoreStock */
        StoreStock: {
            /** Store Id */
            store_id: number;
            /**
             * Too Much
             * @description Products that would lie here longer than they should.
             */
            too_much: number;
            /**
             * Short
             * @description Products that will be sold out before the next delivery.
             */
            short: number;
            /**
             * Worth Fils
             * @description Profit that is lost here if nothing moves.
             */
            worth_fils: number;
        };
        /** DecideLorries */
        DecideLorries: {
            /** Ids */
            ids: number[];
            /**
             * Decision
             * @description `reopen` undoes a yes or a no of the same day: it can be decided again, until the night begins.
             * @enum {string}
             */
            decision: "approve" | "reject" | "reopen";
        };
        /** ExperimentList */
        ExperimentList: {
            /** Items */
            items: components["schemas"]["ExperimentRow"][];
        };
        /** ExperimentRow */
        ExperimentRow: {
            /** Id */
            id: number;
            /** Product Id */
            product_id: number;
            /**
             * A Fils
             * @description Today's price; where it is not the same in all areas, the one of most stores that keep it.
             */
            a_fils: number;
            /**
             * B Fils
             * @description The price that is tried.
             */
            b_fils: number;
            /**
             * Starts
             * Format: date
             * @example 2027-03-14
             */
            starts: string;
            /**
             * Day
             * @description Days with sales so far.
             */
            day: number;
            /**
             * Days
             * @description Planned length.
             */
            days: number;
            /**
             * State
             * @enum {string}
             */
            state: "planned" | "running" | "finished" | "stopped";
            /** Stopped By */
            stopped_by: ("person" | "harm") | null;
            /** @description More profit with B per store and week; null before the first day. */
            effect: components["schemas"]["FilsEstimate"] | null;
            /**
             * Verdict
             * @enum {string}
             */
            verdict: "too_early" | "b_better" | "a_better" | "no_difference";
            /**
             * Adopted
             * @description Whether B became the price everywhere, once it is over.
             */
            adopted: boolean | null;
        };
        /** PlanExperiment */
        PlanExperiment: {
            /** Product Id */
            product_id: number;
            /**
             * B Fils
             * @description Money in fils: 100 fils are one dirham.
             */
            b_fils: number;
            /**
             * Days
             * @default 28
             */
            days?: number;
        };
        /** ExperimentPage */
        ExperimentPage: {
            experiment: components["schemas"]["ExperimentRow"];
            /** Points */
            points: components["schemas"]["ExperimentPoint"][];
            /** Pairs */
            pairs: components["schemas"]["StorePair"][];
            /** @description More units sold with B, in percent. */
            units_percent: components["schemas"]["Estimate"] | null;
            /**
             * Noise Removed Percent
             * @description By looking at what each store sold before the experiment.
             */
            noise_removed_percent: number;
            /**
             * Harm Line Fils
             * @description It stops by itself when even the best end of the range is below this.
             */
            harm_line_fils: number;
            /** @description What the model expected before the start. */
            promised: components["schemas"]["FilsEstimate"];
        };
        /**
         * ExperimentPoint
         * @description After each day: the effect, the range that stays true however often one looks, and the narrower range of a
         *     single look, which is wrong for somebody who looks every day.
         */
        ExperimentPoint: {
            /** Day */
            day: number;
            /**
             * Effect Fils
             * @description Money in fils: 100 fils are one dirham.
             */
            effect_fils: number;
            /**
             * Low Fils
             * @description Money in fils: 100 fils are one dirham.
             */
            low_fils: number;
            /**
             * High Fils
             * @description Money in fils: 100 fils are one dirham.
             */
            high_fils: number;
            /**
             * Single Low Fils
             * @description Money in fils: 100 fils are one dirham.
             */
            single_low_fils: number;
            /**
             * Single High Fils
             * @description Money in fils: 100 fils are one dirham.
             */
            single_high_fils: number;
        };
        /** StorePair */
        StorePair: {
            /** A Store Id */
            a_store_id: number;
            /** B Store Id */
            b_store_id: number;
        };
        /** ExperimentPlan */
        ExperimentPlan: {
            /** Pairs */
            pairs: components["schemas"]["StorePair"][];
            /**
             * A Fils
             * @description Money in fils: 100 fils are one dirham.
             */
            a_fils: number;
            promised: components["schemas"]["FilsEstimate"];
            /**
             * Visible After Days
             * @description When a difference as large as the promised one should be clear; null if not within the length.
             */
            visible_after_days: number | null;
            /**
             * Smallest Visible Fils
             * @description The smallest difference that the planned length can show.
             */
            smallest_visible_fils: number;
        };
        /** StopExperiment */
        StopExperiment: {
            /**
             * Adopt B
             * @description Make B the price in all stores, or go back to A.
             */
            adopt_b: boolean;
        };
        /** LabPage */
        LabPage: {
            prepared: components["schemas"]["LabResult"];
            /** Runs */
            runs: components["schemas"]["LabRun"][];
        };
        /** LabResult */
        LabResult: {
            /** Weeks */
            weeks: number;
            /**
             * Markets
             * @description Each market has other shoppers, other costs and other rivals.
             */
            markets: number;
            /** Strategies */
            strategies: components["schemas"]["StrategyResult"][];
        };
        /** LabRun */
        LabRun: {
            /** Id */
            id: number;
            /**
             * State
             * @enum {string}
             */
            state: "waiting" | "running" | "done" | "failed";
            /** Percent */
            percent: number;
            /** Weeks */
            weeks: number;
            /** Markets */
            markets: number;
            /** Strategies */
            strategies: ("never_change" | "cost_plus" | "follow_cheapest" | "thaman")[];
            /**
             * Least Margin Percent
             * @description 12.5 means 12.5 percent.
             */
            least_margin_percent: number;
            /**
             * Largest Step Percent
             * @description 12.5 means 12.5 percent.
             */
            largest_step_percent: number;
            result: components["schemas"]["LabResult"] | null;
        };
        /** LabWeek */
        LabWeek: {
            /**
             * Starts
             * Format: date
             * @example 2027-03-14
             */
            starts: string;
            /**
             * Profit Percent
             * @description Against cost plus in the same week, mean of the markets.
             */
            profit_percent: number;
        };
        /**
         * StrategyResult
         * @description All percentages are against cost plus, in the same markets.
         */
        StrategyResult: {
            /**
             * Code
             * @enum {string}
             */
            code: "never_change" | "cost_plus" | "follow_cheapest" | "thaman";
            profit_percent: components["schemas"]["Estimate"];
            sales_percent: components["schemas"]["Estimate"];
            visits_percent: components["schemas"]["Estimate"];
            /** @description Cost of what was thrown away, in percent of sales. */
            wasted_percent: components["schemas"]["Estimate"];
            empty_shelf_percent: components["schemas"]["Estimate"];
            /** @description How dear the basket everybody knows is, against the start. */
            price_level_percent: components["schemas"]["Estimate"];
            /** Weeks */
            weeks: components["schemas"]["LabWeek"][];
        };
        /** StartLabRun */
        StartLabRun: {
            /** Strategies */
            strategies: ("never_change" | "cost_plus" | "follow_cheapest" | "thaman")[];
            /**
             * Weeks
             * @default 12
             */
            weeks?: number;
            /**
             * Markets
             * @default 3
             */
            markets?: number;
            /**
             * Least Margin Percent
             * @description 12.5 means 12.5 percent.
             * @default 8
             */
            least_margin_percent?: number;
            /**
             * Largest Step Percent
             * @description 12.5 means 12.5 percent.
             * @default 10
             */
            largest_step_percent?: number;
        };
        /**
         * SimpleWay
         * @description What a plain regression of sales on prices would have said, and why it is wrong: shops raise prices exactly when
         *     people want to buy.
         */
        SimpleWay: {
            /** Bias */
            bias: number;
            /** Typical Error */
            typical_error: number;
            /**
             * Covered Percent
             * @description 12.5 means 12.5 percent.
             */
            covered_percent: number;
        };
        /** TruthOfCategory */
        TruthOfCategory: {
            /** Category Id */
            category_id: number;
            /** Bias */
            bias: number;
            /** Typical Error */
            typical_error: number;
            /**
             * Covered Percent
             * @description 12.5 means 12.5 percent.
             */
            covered_percent: number;
        };
        /** TruthOfEvent */
        TruthOfEvent: {
            /**
             * Event
             * @enum {string}
             */
            event: "ramadan" | "eid_al_fitr" | "eid_al_adha" | "shopping_festival" | "summer_surprises" | "white_friday" | "back_to_school" | "national_day" | "pay_day" | "heat";
            /** Category Id */
            category_id: number;
            guess: components["schemas"]["Estimate"];
            /** Truth */
            truth: number;
        };
        /** TruthOfMarket */
        TruthOfMarket: {
            /** Market */
            market: number;
            /** Bias */
            bias: number;
            /** Typical Error */
            typical_error: number;
            /**
             * Covered Percent
             * @description 12.5 means 12.5 percent.
             */
            covered_percent: number;
        };
        /** TruthPage */
        TruthPage: {
            /**
             * Points
             * @description Reaction to the price of every product in every cluster.
             */
            points: components["schemas"]["TruthPoint"][];
            /** Bias */
            bias: number;
            /** Typical Error */
            typical_error: number;
            /**
             * Covered Percent
             * @description How many ranges hold the truth. It should be 90.
             */
            covered_percent: number;
            simple_way: components["schemas"]["SimpleWay"];
            /** Categories */
            categories: components["schemas"]["TruthOfCategory"][];
            /** Events */
            events: components["schemas"]["TruthOfEvent"][];
            /**
             * Other Markets
             * @description The same method in markets it was not tuned on.
             */
            other_markets: components["schemas"]["TruthOfMarket"][];
            /**
             * Sales Error Percent
             * @description How far off the expected sales of a product in the stores of a cluster are for one week: all differences together, as a part of all packs that were expected. On weeks that were not learned from.
             */
            sales_error_percent: number;
        };
        /** TruthPoint */
        TruthPoint: {
            /** Product Id */
            product_id: number;
            /** Cluster Id */
            cluster_id: number;
            guess: components["schemas"]["Estimate"];
            /** Truth */
            truth: number;
        };
        /** Rules */
        Rules: {
            /**
             * Least Margin Percent
             * @description 12.5 means 12.5 percent.
             */
            least_margin_percent: number;
            /**
             * Largest Step Percent
             * @description 12.5 means 12.5 percent.
             */
            largest_step_percent: number;
            /**
             * Rest Days
             * @description Days between two changes of the same price.
             */
            rest_days: number;
            /**
             * Known Value Percent
             * @description How far a product everybody knows may be above the mean of the other shops.
             */
            known_value_percent: number;
            /**
             * Price Level Percent
             * @description How much dearer than its costs the whole basket may become.
             */
            price_level_percent: number;
            /**
             * Labels Per Night
             * @description Changes per store in one night.
             */
            labels_per_night: number;
            /**
             * Sure Percent
             * @description Propose only what is better with this probability.
             */
            sure_percent: number;
            /**
             * Allow Rises With Permission
             * @description Off: products under the Ministry's price control are never proposed dearer.
             */
            allow_rises_with_permission: boolean;
            /** Largest Markdown Percent */
            largest_markdown_percent: number;
        };
        /** RulesPage */
        RulesPage: {
            rules: components["schemas"]["Rules"];
            /** @description The rules a new desk starts with. */
            usual: components["schemas"]["Rules"];
            /** May Edit */
            may_edit: boolean;
        };
        /**
         * LogEntry
         * @description One line of who did what. A decision about many is one line with their number and what they are worth together;
         *     product, area, store and prices are there when it was about a single one.
         */
        LogEntry: {
            /** Id */
            id: number;
            /**
             * At
             * Format: date-time
             */
            at: string;
            /**
             * Market Day
             * Format: date
             * @example 2027-03-14
             */
            market_day: string;
            /**
             * Role
             * @description Null when the system did it by itself.
             */
            role: ("analyst" | "manager" | "store" | "viewer") | null;
            /** Name */
            name: string;
            /**
             * Action
             * @enum {string}
             */
            action: "signed_in" | "role_changed" | "prices_approved" | "prices_rejected" | "prices_reopened" | "price_suggested" | "price_taken_back" | "markdowns_approved" | "markdowns_rejected" | "markdowns_reopened" | "lorries_approved" | "lorries_rejected" | "lorries_reopened" | "labels_mended" | "experiment_started" | "experiment_stopped" | "rules_changed" | "lab_started" | "day_closed";
            /** Count */
            count: number | null;
            /** Fils */
            fils: number | null;
            /** Product Id */
            product_id: number | null;
            /** Cluster Id */
            cluster_id: number | null;
            /** Store Id */
            store_id: number | null;
            /** Old Fils */
            old_fils: number | null;
            /** New Fils */
            new_fils: number | null;
            /**
             * Reason
             * @description A code: why it was a no, or how an experiment ended (`adopted`, `went_back`, `harm`).
             */
            reason: string | null;
            /** Note */
            note: string | null;
            /**
             * Rules
             * @description Only for `rules_changed`.
             */
            rules: components["schemas"]["RuleChanged"][] | null;
        };
        /** LogPage */
        LogPage: {
            /** Items */
            items: components["schemas"]["LogEntry"][];
            /**
             * Next
             * @description Ask with `after=` this for the older ones; null at the end.
             */
            next: string | null;
        };
        /**
         * RuleChanged
         * @description One limit before and after. A switch is 0 or 1.
         */
        RuleChanged: {
            /**
             * Rule
             * @enum {string}
             */
            rule: "least_margin_percent" | "largest_step_percent" | "rest_days" | "known_value_percent" | "price_level_percent" | "labels_per_night" | "sure_percent" | "allow_rises_with_permission" | "largest_markdown_percent";
            /** Old */
            old: number;
            /** New */
            new: number;
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    health: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Health"];
                };
            };
        };
    };
    me: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Me"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Forbidden */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Unprocessable Entity */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Too Many Requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
        };
    };
    changeRole: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SignIn"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Me"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Forbidden */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Unprocessable Entity */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Too Many Requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
        };
    };
    signIn: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SignIn"];
            };
        };
        responses: {
            /** @description Created */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Me"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Forbidden */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Unprocessable Entity */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Too Many Requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
        };
    };
    signOut: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description No Content */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Forbidden */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Unprocessable Entity */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Too Many Requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
        };
    };
    startAgain: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Me"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Forbidden */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Unprocessable Entity */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Too Many Requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
        };
    };
    setClock: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SetClock"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Clock"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Forbidden */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Unprocessable Entity */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Too Many Requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
        };
    };
    nextDay: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Accepted */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Clock"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Forbidden */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Unprocessable Entity */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Too Many Requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
        };
    };
    streamTicket: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StreamTicket"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Forbidden */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Unprocessable Entity */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Too Many Requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
        };
    };
    today: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TodayPage"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Forbidden */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Unprocessable Entity */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Too Many Requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
        };
    };
    proposals: {
        parameters: {
            query?: {
                state?: "open" | "approved" | "rejected" | "expired";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProposalList"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Forbidden */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Unprocessable Entity */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Too Many Requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
        };
    };
    proposal: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                proposal_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProposalPage"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Forbidden */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Unprocessable Entity */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Too Many Requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
        };
    };
    suggestPrice: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                proposal_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SuggestPrice"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProposalRow"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Forbidden */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Unprocessable Entity */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Too Many Requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
        };
    };
    decideProposals: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DecideProposals"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Outcomes"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Forbidden */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Unprocessable Entity */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Too Many Requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
        };
    };
    changes: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PriceChangeList"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Forbidden */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Unprocessable Entity */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Too Many Requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
        };
    };
    takeBack: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                change_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["TakeBack"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PriceChange"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Forbidden */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Unprocessable Entity */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Too Many Requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
        };
    };
    catalogue: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Catalogue"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Forbidden */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Unprocessable Entity */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Too Many Requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
        };
    };
    products: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProductList"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Forbidden */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Unprocessable Entity */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Too Many Requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
        };
    };
    product: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                product_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProductPage"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Forbidden */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Unprocessable Entity */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Too Many Requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
        };
    };
    calendar: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CalendarPage"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Forbidden */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Unprocessable Entity */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Too Many Requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
        };
    };
    labels: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LabelsPage"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Forbidden */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Unprocessable Entity */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Too Many Requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
        };
    };
    storeLabels: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                store_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StoreShelf"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Forbidden */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Unprocessable Entity */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Too Many Requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
        };
    };
    mendLabels: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                store_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MendLabels"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StoreShelf"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Forbidden */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Unprocessable Entity */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Too Many Requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
        };
    };
    tillsFile: {
        parameters: {
            query: {
                store_id: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description One line for each product */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "text/csv": unknown;
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Forbidden */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Unprocessable Entity */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Too Many Requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
        };
    };
    shopFeed: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Prices by area, and the stores that have some left */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Forbidden */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Unprocessable Entity */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Too Many Requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
        };
    };
    markdowns: {
        parameters: {
            query?: {
                store_id?: number | null;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarkdownList"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Forbidden */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Unprocessable Entity */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Too Many Requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
        };
    };
    markdown: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                markdown_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarkdownPage"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Forbidden */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Unprocessable Entity */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Too Many Requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
        };
    };
    decideMarkdowns: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DecideMarkdowns"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Outcomes"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Forbidden */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Unprocessable Entity */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Too Many Requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
        };
    };
    balance: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BalancePage"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Forbidden */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Unprocessable Entity */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Too Many Requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
        };
    };
    decideLorries: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DecideLorries"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Outcomes"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Forbidden */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Unprocessable Entity */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Too Many Requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
        };
    };
    experiments: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ExperimentList"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Forbidden */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Unprocessable Entity */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Too Many Requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
        };
    };
    startExperiment: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PlanExperiment"];
            };
        };
        responses: {
            /** @description Created */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ExperimentRow"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Forbidden */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Unprocessable Entity */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Too Many Requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
        };
    };
    experiment: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                experiment_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ExperimentPage"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Forbidden */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Unprocessable Entity */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Too Many Requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
        };
    };
    planExperiment: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PlanExperiment"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ExperimentPlan"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Forbidden */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Unprocessable Entity */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Too Many Requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
        };
    };
    stopExperiment: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                experiment_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StopExperiment"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ExperimentRow"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Forbidden */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Unprocessable Entity */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Too Many Requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
        };
    };
    lab: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LabPage"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Forbidden */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Unprocessable Entity */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Too Many Requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
        };
    };
    startLabRun: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StartLabRun"];
            };
        };
        responses: {
            /** @description Accepted */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LabRun"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Forbidden */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Unprocessable Entity */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Too Many Requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
        };
    };
    labRun: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                run_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LabRun"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Forbidden */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Unprocessable Entity */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Too Many Requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
        };
    };
    truth: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TruthPage"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Forbidden */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Unprocessable Entity */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Too Many Requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
        };
    };
    rules: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RulesPage"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Forbidden */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Unprocessable Entity */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Too Many Requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
        };
    };
    changeRules: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["Rules"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RulesPage"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Forbidden */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Unprocessable Entity */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Too Many Requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
        };
    };
    log: {
        parameters: {
            query?: {
                after?: string | null;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LogPage"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Forbidden */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Unprocessable Entity */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
            /** @description Too Many Requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDocument"];
                };
            };
        };
    };
}
