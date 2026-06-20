bind = "127.0.0.1:4016"

workers = 2
worker_class = "uvicorn.workers.UvicornWorker"

timeout = 120
keepalive = 5

loglevel = "info"

accesslog = "-"
errorlog = "-"

preload_app = True
