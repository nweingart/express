'use strict'

var assert = require('node:assert')
var express = require('../')
  , request = require('supertest');

describe('app.requestTimeout(ms)', function(){
  it('should respond normally when handler is fast', function(done){
    var app = express();

    app.use(app.requestTimeout(1000));

    app.use(function(req, res){
      res.json({ timedOut: req.timedOut });
    });

    request(app)
    .get('/')
    .expect(200, { timedOut: false }, done);
  })

  it('should send 408 when handler is slow', function(done){
    var app = express();

    app.use(app.requestTimeout(10));

    app.use(function(req, res){
      setTimeout(function(){
        if (!res.headersSent) {
          res.send('ok');
        }
      }, 50);
    });

    request(app)
    .get('/')
    .expect(408, 'Request Timeout', done);
  })

  it('should clear the timer on normal completion', function(done){
    var app = express();

    app.use(app.requestTimeout(50));

    app.use(function(req, res){
      res.send('ok');
    });

    request(app)
    .get('/')
    .expect(200, 'ok', done);
  })

  it('should pass through to next() properly', function(done){
    var app = express();

    app.use(app.requestTimeout(1000));

    app.use(function(req, res, next){
      req.hit = true;
      next();
    });

    app.use(function(req, res){
      res.json({ hit: req.hit, timedOut: req.timedOut });
    });

    request(app)
    .get('/')
    .expect(200, { hit: true, timedOut: false }, done);
  })

  it('should throw if ms is not a positive number', function(){
    var app = express();

    assert.throws(function(){
      app.requestTimeout('foo');
    }, /argument ms must be a positive number/);

    assert.throws(function(){
      app.requestTimeout(-1);
    }, /argument ms must be a positive number/);

    assert.throws(function(){
      app.requestTimeout(0);
    }, /argument ms must be a positive number/);
  })

  it('should be accessible as express.requestTimeout', function(){
    assert.strictEqual(typeof express.requestTimeout, 'function');
  })
})
