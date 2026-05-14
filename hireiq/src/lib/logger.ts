import pino from "pino";

const isProduction = process.env.NODE_ENV === "production";
const isDevelopment = process.env.NODE_ENV === "development";

const logger = pino(
	{
		level: process.env.LOG_LEVEL || (isProduction ? "info" : "debug"),
		base: {
			env: process.env.NODE_ENV,
			service: "hireiq",
		},
		...(isDevelopment && {
			// Pretty printing for development
			transport: {
				target: "pino-pretty",
				options: {
					colorize: true,
					singleLine: false,
					translateTime: "SYS:standard",
					ignore: "pid,hostname",
				},
			},
		}),
		...(isProduction && {
			// Structured JSON output for production
			serializers: {
				err: pino.stdSerializers.err,
				req: pino.stdSerializers.req,
				res: pino.stdSerializers.res,
			},
		}),
	},
	isProduction ? undefined : process.stdout
);

export default logger;
